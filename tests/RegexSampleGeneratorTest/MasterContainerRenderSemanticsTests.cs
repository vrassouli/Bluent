using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MasterContainerRenderSemanticsTests
{
    [Test]
    public async Task RootPreservesInheritedAttributesAndRendersBothConsumerFragments()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(MasterContainer.MasterPanel)] = Content("Master records"),
            [nameof(MasterContainer.DetailPanel)] = Content("Selected record detail"),
            [nameof(MasterContainer.Breakpoint)] = Breakpoints.Md,
            [nameof(MasterContainer.MasterWidth)] = 320,
            [nameof(MasterContainer.DrawerHeader)] = "Account details",
            [nameof(MasterContainer.Class)] = "consumer-class",
            [nameof(MasterContainer.Style)] = "height: 420px;",
            [nameof(MasterContainer.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "master-container-root",
                ["data-testid"] = "master-container",
                ["aria-label"] = "Accounts and details",
                ["dir"] = "rtl"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"master-container-root\""));
            Assert.That(markup, Does.Contain("class=\"master-container consumer-class\""));
            Assert.That(markup, Does.Contain("style=\"height: 420px;\""));
            Assert.That(markup, Does.Contain("data-testid=\"master-container\""));
            Assert.That(markup, Does.Contain("aria-label=\"Accounts and details\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("Master records"));
            Assert.That(markup, Does.Contain("Selected record detail"));
            Assert.That(markup, Does.Contain("Account details"));
            Assert.That(markup, Does.Contain("drawer-md"));
            Assert.That(markup, Does.Contain("h-md-100"));
            Assert.That(markup, Does.Not.Contain("MediaQuery"));
        });
    }

    [Test]
    public void PublicDirectParameterSurfaceIsUnchangedAndUsesTheExistingBase()
    {
        var type = typeof(MasterContainer);
        var parameters = type
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.Multiple(() =>
        {
            Assert.That(type.IsPublic, Is.True);
            Assert.That(type.IsAbstract, Is.False);
            Assert.That(type.Namespace, Is.EqualTo("Bluent.UI.Components"));
            Assert.That(type.BaseType, Is.EqualTo(typeof(BluentComponentBase)));
            Assert.That(parameters.Keys, Is.EquivalentTo(new[]
            {
                nameof(MasterContainer.MasterPanel),
                nameof(MasterContainer.DetailPanel),
                nameof(MasterContainer.Breakpoint),
                nameof(MasterContainer.MasterWidth),
                nameof(MasterContainer.DrawerHeader),
                nameof(MasterContainer.OpenDetails),
                nameof(MasterContainer.OnClose)
            }));
            Assert.That(parameters[nameof(MasterContainer.MasterPanel)], Is.EqualTo(typeof(RenderFragment)));
            Assert.That(parameters[nameof(MasterContainer.DetailPanel)], Is.EqualTo(typeof(RenderFragment)));
            Assert.That(parameters[nameof(MasterContainer.Breakpoint)], Is.EqualTo(typeof(Breakpoints)));
            Assert.That(parameters[nameof(MasterContainer.MasterWidth)], Is.EqualTo(typeof(int?)));
            Assert.That(parameters[nameof(MasterContainer.DrawerHeader)], Is.EqualTo(typeof(string)));
            Assert.That(parameters[nameof(MasterContainer.OpenDetails)], Is.EqualTo(typeof(bool)));
            Assert.That(parameters[nameof(MasterContainer.OnClose)], Is.EqualTo(typeof(EventCallback<object>)));
        });
    }

    [Test]
    public async Task DrawerCloseAwaitsTheConsumerOnCloseCallback()
    {
        var callbackStarted = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var releaseCallback = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        MasterContainer? captured = null;
        var callback = EventCallback.Factory.Create<dynamic?>(this, async (dynamic? result) =>
        {
            Assert.That(result, Is.EqualTo("saved"));
            callbackStarted.TrySetResult();
            await releaseCallback.Task;
        });

        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        var host = await renderer.Dispatcher.InvokeAsync(() =>
            renderer.RenderComponentAsync<MasterContainerCaptureHost>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(MasterContainerCaptureHost.OnClose)] = callback,
                    [nameof(MasterContainerCaptureHost.OnInstance)] = (Action<MasterContainer>)(instance => captured = instance)
                })));
        await host.QuiescenceTask;

        Assert.That(captured, Is.Not.Null);
        var drawer = typeof(MasterContainer)
            .GetField("_detailsDrawer", BindingFlags.Instance | BindingFlags.NonPublic)!
            .GetValue(captured)!;
        Task? closeTask = null;
        await renderer.Dispatcher.InvokeAsync(() =>
        {
            drawer.GetType().GetMethod("Open", BindingFlags.Instance | BindingFlags.Public)!
                .Invoke(drawer, null);
            drawer.GetType().GetMethod("Close", BindingFlags.Instance | BindingFlags.Public)!
                .Invoke(drawer, new object?[] { "saved" });
            closeTask = (Task)drawer.GetType().GetMethod("AnimationEndedHandler", BindingFlags.Instance | BindingFlags.NonPublic)!
                .Invoke(drawer, null)!;
        });

        await callbackStarted.Task.WaitAsync(TimeSpan.FromSeconds(5));
        Assert.That(closeTask, Is.Not.Null);
        Assert.That(closeTask!.IsCompleted, Is.False,
            "The Drawer close pipeline must await the host's asynchronous OnClose callback.");

        releaseCallback.TrySetResult();
        await closeTask.WaitAsync(TimeSpan.FromSeconds(5));
    }

    private static async Task<string> RenderAsync(IDictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        return await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var rendered = await renderer.RenderComponentAsync<MasterContainer>(ParameterView.FromDictionary(parameters));
            await rendered.QuiescenceTask;
            return rendered.ToHtmlString();
        });
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private static RenderFragment Content(string value) => builder => builder.AddContent(0, value);

    private sealed class MasterContainerCaptureHost : ComponentBase
    {
        [Parameter] public EventCallback<dynamic?> OnClose { get; set; }
        [Parameter] public Action<MasterContainer>? OnInstance { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<MasterContainer>(0);
            builder.AddAttribute(1, nameof(MasterContainer.OnClose), OnClose);
            builder.AddComponentReferenceCapture(2, instance => OnInstance?.Invoke((MasterContainer)instance));
            builder.CloseComponent();
        }
    }
}
