using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Components.ToastComponent;
using Bluent.UI.Extensions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class ToastRenderSemanticsTests
{
    [TestCase(ToastIntend.None, "presentation", null, true)]
    [TestCase(ToastIntend.Info, "presentation", null, true)]
    [TestCase(ToastIntend.Success, "alert", "assertive", false)]
    [TestCase(ToastIntend.Warning, "alert", "assertive", false)]
    [TestCase(ToastIntend.Error, "alert", "assertive", false)]
    public async Task ContainerAnnouncementSemanticsUseSeparateStablePoliteSlotsAndUrgentAlerts(
        ToastIntend intend, string toastRole, string? toastLive, bool isPolite)
    {
        var markup = await RenderServiceToastAsync(intend, "Saved", "Your changes were saved.");
        const string slotPattern = "<div class=\"bui-toast-slot-status (?:is-empty|has-toast)\"[^>]*role=\"status\" aria-live=\"polite\" aria-atomic=\"true\">";
        var toastRoot = Regex.Match(markup, "<div id=\"[^\"]+\" class=\"bui-toast[^\"]*\"[^>]*>");
        var populatedSlot = Regex.Match(markup,
            "<div class=\"bui-toast-slot-status has-toast\"[^>]*>(?<content>.*?)</div>", RegexOptions.Singleline);
        var emptySlot = Regex.Match(markup,
            "<div class=\"bui-toast-slot-status is-empty\"[^>]*>(?<content>.*?)</div>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(Regex.Matches(markup, slotPattern).Count, Is.EqualTo(24),
                "Each of the six placements must pre-render four stable polite slots.");
            Assert.That(toastRoot.Success, Is.True, markup);
            Assert.That(toastRoot.Value, Does.Contain($"role=\"{toastRole}\""));
            if (isPolite)
            {
                Assert.That(populatedSlot.Success, Is.True, markup);
                Assert.That(populatedSlot.Groups["content"].Value, Does.Contain("class=\"bui-toast "));
                Assert.That(toastRoot.Value, Does.Not.Contain("aria-live="));
                Assert.That(toastRoot.Value, Does.Not.Contain("aria-atomic="));
            }
            else
            {
                Assert.That(emptySlot.Success, Is.True, markup);
                Assert.That(emptySlot.Groups["content"].Value, Does.Not.Contain("class=\"bui-toast "));
                Assert.That(toastRoot.Value, Does.Contain($"aria-live=\"{toastLive}\""));
                Assert.That(toastRoot.Value, Does.Contain("aria-atomic=\"true\""));
            }
            Assert.That(markup, Does.Contain("Saved"));
            Assert.That(markup, Does.Contain("Your changes were saved."));
        });
    }

    [Test]
    public async Task ContainerPreRendersTwentyFourStablePoliteSlotsBeforeAnyToast()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<ToastContainer>();
            await container.QuiescenceTask;
            return container.ToHtmlString();
        });

        Assert.That(Regex.Matches(markup,
            "<div class=\"bui-toast-slot-status is-empty\"[^>]*role=\"status\" aria-live=\"polite\" aria-atomic=\"true\">" ).Count,
            Is.EqualTo(24), markup);
        Assert.That(markup, Does.Not.Contain("class=\"bui-toast "));
    }
    [Test]
    public async Task ToastPreservesRootAttributesClassStyleAndCustomContent()
    {
        RenderFragment content = builder =>
        {
            builder.OpenElement(0, "section");
            builder.AddAttribute(1, "data-toast-content", "custom");
            builder.AddContent(2, "Custom workflow content");
            builder.CloseElement();
        };
        var markup = await RenderToastAsync(null, null, new Dictionary<string, object?>
        {
            [nameof(Toast.Class)] = "custom-toast",
            [nameof(Toast.Style)] = "max-width: 320px;",
            [nameof(Toast.ChildContent)] = content,
            [nameof(Toast.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["data-testid"] = "toast-root",
                ["aria-label"] = "Background sync status"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-toast custom-toast\""));
            Assert.That(markup, Does.Contain("style=\"max-width: 320px;\""));
            Assert.That(markup, Does.Contain("data-testid=\"toast-root\""));
            Assert.That(markup, Does.Contain("aria-label=\"Background sync status\""));
            Assert.That(markup, Does.Contain("role=\"status\""));
            Assert.That(markup, Does.Contain("aria-live=\"polite\""));
            Assert.That(markup, Does.Contain("data-toast-content=\"custom\""));
            Assert.That(markup, Does.Contain("Custom workflow content"));
        });
    }

    [Test]
    public void PublicParameterSurfaceIsExplicitAndKeepsExistingMembers()
    {
        var parameters = typeof(Toast)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();
        Assert.That(parameters, Is.EquivalentTo(new[] { "ChildContent", "Duration", "Placement", "OnClose" }));

        var configParameters = typeof(ToastConfiguration)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Select(property => property.Name)
            .ToArray();
        Assert.That(configParameters, Is.EquivalentTo(new[] { "Duration", "Placement" }));

        var publicConstructors = typeof(ToastConfiguration).GetConstructors(BindingFlags.Instance | BindingFlags.Public);
        Assert.That(publicConstructors, Has.Length.EqualTo(1));
        Assert.That(publicConstructors[0].GetParameters().Select(parameter => parameter.ParameterType),
            Is.EqualTo(new[] { typeof(int?), typeof(ToastPlacement) }));
    }

    [Test]
    public async Task MultipleAnimationEndEventsCompleteToastOnlyOnce()
    {
        var toast = new Toast();
        typeof(Toast).GetField("_hiding", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(toast, true);
        var closeCount = 0;
        typeof(Toast).GetField("<OnClose>k__BackingField", BindingFlags.Instance | BindingFlags.NonPublic)!
            .SetValue(toast, EventCallback.Factory.Create<dynamic?>(this, _ =>
            {
                closeCount++;
                return Task.CompletedTask;
            }));
        var handler = typeof(Toast).GetMethod("AnimationEndedHandler", BindingFlags.Instance | BindingFlags.NonPublic)!;
        await (Task)handler.Invoke(toast, null)!;
        await (Task)handler.Invoke(toast, null)!;
        Assert.That(closeCount, Is.EqualTo(1));
    }

    [Test]
    public async Task PointerAndKeyboardFocusPauseAndResumeTheAutoDismissTimer()
    {
        var toast = new Toast();
        typeof(Toast).GetProperty(nameof(Toast.Duration))!.SetValue(toast, 60_000);
        var timerField = typeof(Toast).GetField("_timer", BindingFlags.Instance | BindingFlags.NonPublic)!;
        timerField.SetValue(toast, new Timer(_ => { }, null, Timeout.Infinite, Timeout.Infinite));

        var pointerEnter = typeof(Toast).GetMethod("PointerEnterHandle", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var focusEnter = typeof(Toast).GetMethod("FocusEnterHandle", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var pointerLeave = typeof(Toast).GetMethod("PointerLeaveHandler", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var focusLeave = typeof(Toast).GetMethod("FocusLeaveHandler", BindingFlags.Instance | BindingFlags.NonPublic)!;

        pointerEnter.Invoke(toast, null);
        focusEnter.Invoke(toast, null);
        Assert.That(timerField.GetValue(toast), Is.Null, "Keyboard focus pauses the timeout.");

        pointerLeave.Invoke(toast, null);
        Assert.That(timerField.GetValue(toast), Is.Null, "Leaving the pointer must not resume while keyboard focus remains inside.");

        focusLeave.Invoke(toast, null);
        Assert.That(timerField.GetValue(toast), Is.Not.Null, "Leaving both pointer and keyboard focus resumes the timeout.");

        await toast.DisposeAsync();
        Assert.That(timerField.GetValue(toast), Is.Null, "Disposal releases the active timeout.");
    }

    [Test]
    public async Task RenderFragmentServiceOverloadRendersCallerSuppliedContent()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        string markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<ToastContainer>();
            await container.QuiescenceTask;
            RenderFragment content = builder =>
            {
                builder.OpenElement(0, "section");
                builder.AddAttribute(1, "data-fragment-toast", "true");
                builder.AddContent(2, "Fragment-backed feedback");
                builder.CloseElement();
            };
            _ = services.GetRequiredService<IToastService>().ShowAsync(content, new ToastConfiguration(null));
            markup = container.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("data-fragment-toast=\"true\""));
            Assert.That(markup, Does.Contain("Fragment-backed feedback"));
            Assert.That(markup, Does.Contain("role=\"status\""));
        });
    }

    [Test]
    public async Task GenericComponentServiceOverloadRendersCallerSuppliedComponent()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        string markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<ToastContainer>();
            await container.QuiescenceTask;
            var parameters = new[]
            {
                new KeyValuePair<string, object?>(nameof(TestToastContent.Message), "Component-backed feedback")
            };
            _ = services.GetRequiredService<IToastService>().ShowAsync<TestToastContent>(
                new ToastConfiguration(null), parameters);
            markup = container.ToHtmlString();
        });

        Assert.That(markup, Does.Contain("Component-backed feedback"));
    }

    [Test]
    public async Task EachPlacementShowsAtMostFourToastsAndEvictionCompletesOldestRequest()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var pending = new List<Task<dynamic?>>();
        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<ToastContainer>();
                var service = services.GetRequiredService<IToastService>();
                for (var index = 0; index < 5; index++)
                {
                    var message = $"Toast {index + 1}";
                    pending.Add(service.ShowAsync(message, config => config.SetDuration(null)
                        .SetPlace(ToastPlacement.BottomEnd).SetIntend(ToastIntend.Info)));
                }
                await container.QuiescenceTask;
                var markup = container.ToHtmlString();
                Assert.That(markup.Split("class=\"bui-toast ", StringSplitOptions.None).Length - 1, Is.EqualTo(4), markup);
                Assert.That(markup, Does.Not.Contain("Toast 1"));
                Assert.That(markup, Does.Contain("Toast 2"));
                Assert.That(markup, Does.Contain("Toast 5"));
                Assert.That(pending[0].IsCompletedSuccessfully, Is.True);
                Assert.That(pending.Skip(1).All(task => !task.IsCompleted), Is.True);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }
    }

    [Test]
    public async Task ToastEventsRaisedFromBackgroundThreadsAreMarshaledToTheRenderer()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        try
        {
            var container = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var rendered = await renderer.RenderComponentAsync<ToastContainer>();
                await rendered.QuiescenceTask;
                return rendered;
            });

            Task<dynamic?> pending = null!;
            await Task.Run(() =>
            {
                pending = services.GetRequiredService<IToastService>().ShowAsync("Background notification", config =>
                    config.SetDuration(null).SetIntend(ToastIntend.Info));
            });

            string markup = string.Empty;
            await renderer.Dispatcher.InvokeAsync(() => markup = container.ToHtmlString());

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("Background notification"));
                Assert.That(markup, Does.Contain("aria-live=\"polite\""));
                Assert.That(pending.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }
    }

    [Test]
    public async Task ContainerDisposalCompletesEveryOutstandingShowAsyncRequest()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?> pending = null!;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<ToastContainer>();
            await container.QuiescenceTask;
            pending = services.GetRequiredService<IToastService>().ShowAsync("Pending until container disposal", config =>
                config.SetDuration(null));
        });

        Assert.That(pending.IsCompleted, Is.False);
        await renderer.DisposeAsync();

        Assert.That(pending.IsCompletedSuccessfully, Is.True);
        Assert.That((object?)await pending, Is.Null);
    }

    [Test]
    public async Task MissingToastContainerCompletesShowAsyncInsteadOfLeavingAnUnobservedTaskPending()
    {
        await using var services = CreateServices();
        var result = services.GetRequiredService<IToastService>().ShowAsync("No active container", config => config.SetDuration(null));
        Assert.That(result.IsCompletedSuccessfully, Is.True);
        Assert.That((object?)await result, Is.Null);
    }

    private static async Task<string> RenderServiceToastAsync(ToastIntend intend, string title, string? message)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<ToastContainer>();
            await container.QuiescenceTask;
            _ = services.GetRequiredService<IToastService>().ShowAsync(title, config => config
                .SetMessage(message)
                .SetIntend(intend)
                .SetDuration(null));
            markup = container.ToHtmlString();
        });
        return markup;
    }

    private static async Task<string> RenderToastAsync(string? title, string? message,
        Dictionary<string, object?>? parameters = null)
    {
        parameters ??= new Dictionary<string, object?>();
        parameters[nameof(Toast.Duration)] = null;
        if (!parameters.ContainsKey(nameof(Toast.ChildContent)) && title is not null)
        {
            parameters[nameof(Toast.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "div");
                builder.AddContent(1, title);
                if (message is not null)
                {
                    builder.OpenElement(2, "p");
                    builder.AddContent(3, message);
                    builder.CloseElement();
                }
                builder.CloseElement();
            });
        }
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var rendered = await renderer.RenderComponentAsync<Toast>(ParameterView.FromDictionary(parameters));
            await rendered.QuiescenceTask;
            markup = rendered.ToHtmlString();
        });
        return markup;
    }

    private sealed class TestToastContent : ComponentBase
    {
        [Parameter] public string? Message { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenElement(0, "p");
            builder.AddAttribute(1, "data-component-toast", "true");
            builder.AddContent(2, Message);
            builder.CloseElement();
        }
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }
}
