using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Rendering;
using Bluent.UI.Extensions;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class MediaQueryRenderSemanticsTests
{
    [Test]
    public async Task MediaQueryRemainsNonVisualAndDoesNotInventInteractiveDom()
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<MediaQuery>();
            await component.QuiescenceTask;
            return component.ToHtmlString();
        });

        Assert.That(markup, Is.Empty);
    }

    [Test]
    public void PreservesTheExistingPublicConsumerContractAndBreakpointValues()
    {
        Assert.Multiple(() =>
        {
            Assert.That(typeof(MediaQuery).GetProperty(nameof(MediaQuery.OnChange))?.PropertyType,
                Is.EqualTo(typeof(EventCallback<Breakpoints>)));
            Assert.That(typeof(MediaQuery).GetProperty(nameof(MediaQuery.DomHelper))?.PropertyType,
                Is.EqualTo(typeof(IDomHelper)));
            Assert.That(Enum.GetValues<Breakpoints>().Select(value => (int)value),
                Is.EqualTo(new[] { 0, 576, 768, 992, 1200, 1400 }));
            Assert.That(typeof(MediaQuery).GetMethod("DisposeAsync", BindingFlags.Instance | BindingFlags.Public),
                Is.Null, "IAsyncDisposable is explicit so it does not add a new public method.");
            Assert.That(typeof(MediaQuery).GetMethod("OnBreakpointChangedAsync", BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly),
                Is.Null, "The JS callback target must not add a public component method.");
        });
    }

    [Test]
    public async Task BreakpointCallbackNotifiesOnlyValidDistinctValuesInInvocationOrder()
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var notifications = new List<Breakpoints>();

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<MediaQueryCallbackHost>(ParameterView.FromDictionary(
                new Dictionary<string, object?> { [nameof(MediaQueryCallbackHost.OnChanged)] = (Action<Breakpoints>)(notifications.Add) }));
            await root.QuiescenceTask;
            var instance = CapturedMediaQuery!;

            await instance.HandleBreakpointChangedAsync((int)Breakpoints.Xs);
            await instance.HandleBreakpointChangedAsync((int)Breakpoints.Xs);
            await instance.HandleBreakpointChangedAsync(575);
            await instance.HandleBreakpointChangedAsync((int)Breakpoints.Sm);
            await instance.HandleBreakpointChangedAsync((int)Breakpoints.Md);
            await instance.HandleBreakpointChangedAsync((int)Breakpoints.Lg);
        });

        Assert.That(notifications, Is.EqualTo(new[] { Breakpoints.Xs, Breakpoints.Sm, Breakpoints.Md, Breakpoints.Lg }));
    }

    private static MediaQuery? CapturedMediaQuery { get; set; }

    private sealed class MediaQueryCallbackHost : ComponentBase
    {
        [Parameter] public Action<Breakpoints>? OnChanged { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<MediaQuery>(0);
            builder.AddAttribute(1, nameof(MediaQuery.OnChange), EventCallback.Factory.Create<Breakpoints>(
                this, breakpoint => OnChanged?.Invoke(breakpoint)));
            builder.AddComponentReferenceCapture(2, instance => CapturedMediaQuery = (MediaQuery)instance);
            builder.CloseComponent();
        }
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }
}
