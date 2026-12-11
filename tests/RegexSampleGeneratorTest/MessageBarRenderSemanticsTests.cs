using System.Reflection;
using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class MessageBarRenderSemanticsTests
{
    [Test]
    public async Task DefaultMessageUsesPoliteLiveRegionAndDecorativeIcon()
    {
        var markup = await RenderMessageBarAsync(new Dictionary<string, object?>
        {
            [nameof(MessageBar.ChildContent)] = Content("Your changes have been saved.")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-message-bar"));
            Assert.That(markup, Does.Contain("class=\"body\" role=\"status\" aria-atomic=\"true\""));
            Assert.That(markup, Does.Contain("class=\"icon\" aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain("Your changes have been saved."));
            Assert.That(markup, Does.Not.Contain("aria-live="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [TestCase(MessageBarType.Warning, "alert")]
    [TestCase(MessageBarType.Danger, "alert")]
    [TestCase(MessageBarType.Default, "status")]
    [TestCase(MessageBarType.Information, "status")]
    [TestCase(MessageBarType.Success, "status")]
    public async Task LiveRegionUrgencyMatchesMessageType(MessageBarType type, string expectedRole)
    {
        var markup = await RenderMessageBarAsync(new Dictionary<string, object?>
        {
            [nameof(MessageBar.Type)] = type,
            [nameof(MessageBar.ChildContent)] = Content("Message body")
        });

        Assert.That(markup, Does.Contain($"role=\"{expectedRole}\""));
    }

    [Test]
    public async Task ActionsAndDismissRemainOutsideTheMessageLiveRegion()
    {
        var markup = await RenderMessageBarAsync(new Dictionary<string, object?>
        {
            [nameof(MessageBar.Type)] = MessageBarType.Warning,
            [nameof(MessageBar.Dismissable)] = true,
            [nameof(MessageBar.DismissButtonLabel)] = "Close warning",
            [nameof(MessageBar.ChildContent)] = Content("Your session will expire soon."),
            [nameof(MessageBar.Actions)] = Content("Review action")
        });

        var bodyStart = markup.IndexOf("class=\"body\"", StringComparison.Ordinal);
        var bodyEnd = markup.IndexOf("</div>", bodyStart, StringComparison.Ordinal);
        var actionsStart = markup.IndexOf("class=\"actions\"", StringComparison.Ordinal);
        var dismissStart = markup.IndexOf("class=\"dismiss\"", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(bodyStart, Is.GreaterThanOrEqualTo(0));
            Assert.That(bodyEnd, Is.GreaterThan(bodyStart));
            Assert.That(actionsStart, Is.GreaterThan(bodyEnd), "Interactive actions must be siblings of the live region.");
            Assert.That(dismissStart, Is.GreaterThan(bodyEnd), "The dismiss control must be a sibling of the live region.");
            Assert.That(markup, Does.Contain("aria-label=\"Close warning\""));
            Assert.That(markup, Does.Contain("Review action"));
        });
    }

    [Test]
    public async Task DismissButtonUsesPersianLocalizedNameWhenNoOverrideIsProvided()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        var originalUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            var persianCulture = CultureInfo.GetCultureInfo("fa-IR");
            CultureInfo.CurrentCulture = persianCulture;
            CultureInfo.CurrentUICulture = persianCulture;

            var markup = await RenderMessageBarAsync(new Dictionary<string, object?>
            {
                [nameof(MessageBar.Dismissable)] = true,
                [nameof(MessageBar.ChildContent)] = Content("پیام آزمایشی")
            });

            var decoded = System.Net.WebUtility.HtmlDecode(markup);
            Assert.Multiple(() =>
            {
                Assert.That(decoded, Does.Contain("aria-label=\"بستن پیام\""));
                Assert.That(decoded, Does.Contain("title=\"بستن پیام\""));
            });
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
            CultureInfo.CurrentUICulture = originalUiCulture;
        }
    }
    [Test]
    public async Task DismissedParameterCanBeUpdatedInBothDirectionsAndLocalDismissalSurvivesUnchangedParentValue()
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        MessageBar? messageBar = null;
        var dismissedChanges = new List<bool>();
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<MessageBarCaptureHost>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(MessageBarCaptureHost.OnReference)] = (Action<MessageBar>)(instance => messageBar = instance),
                    [nameof(MessageBarCaptureHost.InitialDismissed)] = false,
                    [nameof(MessageBarCaptureHost.Dismissable)] = true,
                    [nameof(MessageBarCaptureHost.DismissedChanged)] = EventCallback.Factory.Create<bool>(this, value => dismissedChanges.Add(value))
                }));
            await root.QuiescenceTask;
        });

        Assert.That(messageBar, Is.Not.Null);
        Assert.That(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString), Does.Contain("Message remains visible"));

        var dismiss = typeof(MessageBar).GetMethod("HandleDismiss", BindingFlags.Instance | BindingFlags.NonPublic);
        var stateHasChanged = typeof(ComponentBase).GetMethod("StateHasChanged", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(dismiss, Is.Not.Null);
        Assert.That(stateHasChanged, Is.Not.Null);

        // HtmlRenderer does not synthesize the event-dispatch render that Blazor normally performs.
        await renderer.Dispatcher.InvokeAsync(async () => await (Task)dismiss!.Invoke(messageBar, null)!);
        await renderer.Dispatcher.InvokeAsync(() => stateHasChanged!.Invoke(messageBar, null));
        Assert.That(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString), Does.Not.Contain("Message remains visible"));
        Assert.That(dismissedChanges, Is.EqualTo(new[] { true }));

        // An unchanged controlled value does not overwrite a local dismissal.
        await renderer.Dispatcher.InvokeAsync(async () =>
            await messageBar!.SetParametersAsync(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(MessageBar.Dismissed)] = false
            })));
        Assert.That(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString), Does.Not.Contain("Message remains visible"));

        // A genuine external transition to true and then false is authoritative.
        await renderer.Dispatcher.InvokeAsync(async () =>
            await messageBar!.SetParametersAsync(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(MessageBar.Dismissed)] = true
            })));
        Assert.That(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString), Does.Not.Contain("Message remains visible"));

        await renderer.Dispatcher.InvokeAsync(async () =>
            await messageBar!.SetParametersAsync(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(MessageBar.Dismissed)] = false
            })));
        Assert.That(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString), Does.Contain("Message remains visible"));
    }

    [Test]
    public async Task OnDismissRemainsAnOverrideAndDoesNotRunTheDefaultDismissedCallback()
    {
        var dismissCount = 0;
        var dismissedChangedValues = new List<bool>();
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        MessageBar? messageBar = null;
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<MessageBarCaptureHost>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(MessageBarCaptureHost.OnReference)] = (Action<MessageBar>)(instance => messageBar = instance),
                    [nameof(MessageBarCaptureHost.OnDismiss)] = EventCallback.Factory.Create(this, () => dismissCount++),
                    [nameof(MessageBarCaptureHost.DismissedChanged)] = EventCallback.Factory.Create<bool>(this, value => dismissedChangedValues.Add(value)),
                    [nameof(MessageBarCaptureHost.InitialDismissed)] = false,
                    [nameof(MessageBarCaptureHost.Dismissable)] = true
                }));
            await root.QuiescenceTask;
        });

        var initial = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.That(initial, Does.Contain("aria-label=\"Dismiss message\""));

        var dismiss = typeof(MessageBar).GetMethod("HandleDismiss", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(dismiss, Is.Not.Null);
        await renderer.Dispatcher.InvokeAsync(async () => await (Task)dismiss!.Invoke(messageBar, null)!);

        var afterDismiss = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(dismissCount, Is.EqualTo(1));
            Assert.That(dismissedChangedValues, Is.Empty);
            Assert.That(afterDismiss, Does.Contain("Message remains visible"));
        });
    }

    private static RenderFragment Content(string text) => builder => builder.AddContent(0, text);

    private static async Task<string> RenderMessageBarAsync(Dictionary<string, object?> parameters)
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<MessageBar>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class MessageBarCaptureHost : ComponentBase
    {
        [Parameter] public Action<MessageBar>? OnReference { get; set; }
        [Parameter] public bool InitialDismissed { get; set; }
        [Parameter] public bool Dismissable { get; set; }
        [Parameter] public EventCallback OnDismiss { get; set; }
        [Parameter] public EventCallback<bool> DismissedChanged { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<MessageBar>(0);
            builder.AddAttribute(1, nameof(MessageBar.Dismissed), InitialDismissed);
            builder.AddAttribute(2, nameof(MessageBar.Dismissable), Dismissable);
            builder.AddAttribute(3, nameof(MessageBar.OnDismiss), OnDismiss);
            builder.AddAttribute(4, nameof(MessageBar.DismissedChanged), DismissedChanged);
            builder.AddAttribute(5, nameof(MessageBar.ChildContent), Content("Message remains visible"));
            builder.AddComponentReferenceCapture(6, instance => OnReference?.Invoke((MessageBar)instance));
            builder.CloseComponent();
        }
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
