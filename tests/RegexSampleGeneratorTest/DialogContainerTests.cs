using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Components.DialogComponent;
using Bluent.UI.Extensions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public class DialogContainerTests
{
    [Test]
    public async Task OpeningSecondDialogKeepsFirstDialogOpen()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var renderedContainer = await renderer.RenderComponentAsync<DialogContainer>();
            var dialogService = services.GetRequiredService<IDialogService>();

            var firstResult = dialogService.ShowAsync(TextContent("First dialog"));
            var secondResult = dialogService.ShowAsync(TextContent("Second dialog"));
            await renderedContainer.QuiescenceTask;

            var markup = renderedContainer.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(CountOccurrences(markup, "class=\"dialog-wrapper\""), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-dialog "), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-overlay "), Is.EqualTo(2));
                Assert.That(markup, Does.Contain("First dialog"));
                Assert.That(markup, Does.Contain("Second dialog"));
                Assert.That(firstResult.IsCompleted, Is.False);
                Assert.That(secondResult.IsCompleted, Is.False);
            });
        });
    }

    [Test]
    public async Task OverlayDismissalIsConfigurablePerDialogAndDefaultsToEnabled()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var hostParameters = new Dictionary<string, object?> { [nameof(DialogContainerHost.Capture)] = (Action<DialogContainer>)(instance => _capturedContainer = instance) };
            var container = await renderer.RenderComponentAsync<DialogContainerHost>(ParameterView.FromDictionary(hostParameters));
            var service = services.GetRequiredService<IDialogService>();
            var defaultResult = service.ShowAsync(TextContent("Default overlay closes"));
            var persistentResult = service.ShowAsync(
                TextContent("Disabled overlay remains open"),
                new DialogConfiguration { CloseOnOverlayClick = false });
            var configuredResult = service.ShowAsync<EmptyDialogBody>(
                "Configurator overlay remains open", null,
                options => options.SetCloseOnOverlayClick(false));
            await container.QuiescenceTask;

            var dialogContainer = _capturedContainer!;
            var contexts = (List<DialogContext>)typeof(DialogContainer)
                .GetField("_contexts", BindingFlags.Instance | BindingFlags.NonPublic)!
                .GetValue(dialogContainer)!;
            var click = typeof(DialogContainer).GetMethod(
                "OverlayClickHandler", BindingFlags.Instance | BindingFlags.NonPublic)!;

            Assert.Multiple(() =>
            {
                Assert.That(new DialogConfiguration().CloseOnOverlayClick, Is.True);
                Assert.That(contexts[0].Config.CloseOnOverlayClick, Is.True);
                Assert.That(contexts[1].Config.CloseOnOverlayClick, Is.False);
                Assert.That(contexts[2].Config.CloseOnOverlayClick, Is.False);
                Assert.That(defaultResult.IsCompleted, Is.False);
                Assert.That(persistentResult.IsCompleted, Is.False);
                Assert.That(configuredResult.IsCompleted, Is.False);
            });

            // Click the disabled instances first: neither captured Dialog may enter its hide state.
            click.Invoke(dialogContainer, new object[] { contexts[1] });
            click.Invoke(dialogContainer, new object[] { contexts[2] });
            Assert.That(contexts[1].DialogReference!.GetClasses(), Does.Not.Contain("hide"));
            Assert.That(contexts[2].DialogReference!.GetClasses(), Does.Not.Contain("hide"));

            // The default-enabled overlay closes only the Dialog whose own context was clicked.
            click.Invoke(dialogContainer, new object[] { contexts[0] });
            Assert.That(contexts[0].DialogReference!.GetClasses(), Does.Contain("hide"));
            Assert.That(contexts[1].DialogReference!.GetClasses(), Does.Not.Contain("hide"));
            Assert.That(contexts[2].DialogReference!.GetClasses(), Does.Not.Contain("hide"));
        });
    }

    [Test]
    public async Task NonModalDialogOverlayDismissalSettingHasNoOverlayToHandle()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var service = services.GetRequiredService<IDialogService>();
            _ = service.ShowAsync(TextContent("Modeless with overlay dismissal false"),
                new DialogConfiguration(modal: false) { CloseOnOverlayClick = false });
            await container.QuiescenceTask;

            Assert.That(container.ToHtmlString(), Does.Not.Contain("class=\"bui-overlay "));
        });
    }

    [Test]
    public async Task NonModalDialogDoesNotAddAnotherOverlay()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var renderedContainer = await renderer.RenderComponentAsync<DialogContainer>();
            var dialogService = services.GetRequiredService<IDialogService>();

            _ = dialogService.ShowAsync(TextContent("Modal dialog"));
            _ = dialogService.ShowAsync(
                TextContent("Non-modal dialog"),
                new DialogConfiguration(modal: false));
            await renderedContainer.QuiescenceTask;

            var markup = renderedContainer.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(CountOccurrences(markup, "class=\"dialog-wrapper\""), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-overlay "), Is.EqualTo(1));
                Assert.That(markup, Does.Contain("--dialog-stack-index: 0"));
                Assert.That(markup, Does.Contain("--dialog-stack-index: 1"));
            });
        });
    }

    [Test]
    public async Task NamedDialogDoesNotClaimModalSemanticsWithoutKeyboardModality()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var service = services.GetRequiredService<IDialogService>();
            _ = service.ShowAsync(TextContent("Named non-modal semantics"), new DialogConfiguration(modal: true)
            {
                AccessibleName = "Review details"
            });
            await container.QuiescenceTask;
            var markup = container.ToHtmlString();
            Assert.That(markup, Does.Contain("role=\"dialog\""));
            Assert.That(markup, Does.Contain("aria-label=\"Review details\""));
            Assert.That(markup, Does.Not.Contain("aria-modal=\"true\""));
            Assert.That(markup, Does.Not.Contain("data-bui-v3-keyboard-modal"));
        });
    }

    [Test]
    public async Task ModalKeyboardConfigurationRequiresModalAndAccessibleName()
    {
        await using var services = CreateServices();
        var service = services.GetRequiredService<IDialogService>();
        Assert.Throws<ArgumentException>(() => service.ShowAsync(TextContent("Invalid keyboard modal"),
            new DialogConfiguration(modal: false) { AccessibleName = "Named but nonmodal", EnableModalKeyboard = true }));
        Assert.Throws<ArgumentException>(() => service.ShowAsync(TextContent("Unnamed keyboard modal"),
            new DialogConfiguration(modal: true) { EnableModalKeyboard = true }));
    }

    [Test]
    public async Task OptInTitleDialogsReferenceExactlyTheirOwnHeadings()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var dialogService = services.GetRequiredService<IDialogService>();
            _ = dialogService.ShowAsync<EmptyDialogBody>(
                "First real heading", null,
                options => options.SetAccessibleDialog("Outdated fallback", "Close dialog"));
            _ = dialogService.ShowAsync<EmptyDialogBody>(
                "Second real heading", null,
                options => options.SetAccessibleDialog("Other fallback", "Close dialog"));
            await container.QuiescenceTask;

            var html = container.ToHtmlString();
            var refs = System.Text.RegularExpressions.Regex.Matches(
                html, "aria-labelledby=\"([^\"]+)\"");
            Assert.That(refs.Count, Is.EqualTo(2), html);
            Assert.That(refs[0].Groups[1].Value, Is.Not.EqualTo(refs[1].Groups[1].Value));
            foreach (System.Text.RegularExpressions.Match match in refs)
                Assert.That(CountOccurrences(html, "id=\"" + match.Groups[1].Value + "\""),
                            Is.EqualTo(1), html);
            Assert.Multiple(() =>
            {
                Assert.That(html, Does.Contain("First real heading"));
                Assert.That(html, Does.Contain("Second real heading"));
                Assert.That(html, Does.Not.Contain("Outdated fallback\""));
                Assert.That(html, Does.Not.Contain("Other fallback\""));
            });
        });
    }

    [Test]
    public async Task OptInCustomContentWithoutHeaderRetainsExplicitNameOnly()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var dialogService = services.GetRequiredService<IDialogService>();
            _ = dialogService.ShowAsync(TextContent("Custom, no h2"),
                new DialogConfiguration(modal: false) { AccessibleName = "پنجره سفارشی" });
            await container.QuiescenceTask;
            var html = container.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(html, Does.Contain("role=\"dialog\""));
                Assert.That(System.Net.WebUtility.HtmlDecode(html), Does.Contain("aria-label=\"پنجره سفارشی\""));
                Assert.That(html, Does.Not.Contain("aria-labelledby="));
            });
        });
    }

    [Test]
    public async Task OptedInTitleAndCustomDialogsDescribeOnlyTheirOwnVisibleNodes()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var service = services.GetRequiredService<IDialogService>();
            _ = service.ShowAsync<EmptyDialogBody>("Titled content", null,
                options => options.SetAccessibleDialog("Titled content", "Close")
                                  .SetAccessibleDescription("Visible explanatory text"));
            _ = service.ShowAsync(TextContent("Custom body"), new DialogConfiguration(modal: false)
            {
                AccessibleName = "پنجره سفارشی",
                AccessibleDescription = "توضیح سفارشی"
            });
            await container.QuiescenceTask;
            var html = System.Net.WebUtility.HtmlDecode(container.ToHtmlString());
            var refs = System.Text.RegularExpressions.Regex.Matches(html, "aria-describedby=\"([^\"]+)\"");
            Assert.That(refs.Count, Is.EqualTo(2), html);
            Assert.That(refs[0].Groups[1].Value, Is.Not.EqualTo(refs[1].Groups[1].Value));
            foreach (System.Text.RegularExpressions.Match match in refs)
                Assert.That(CountOccurrences(html, "id=\"" + match.Groups[1].Value + "\""),
                    Is.EqualTo(1), html);
            Assert.Multiple(() =>
            {
                Assert.That(html, Does.Contain("Visible explanatory text"));
                Assert.That(html, Does.Contain("توضیح سفارشی"));
                Assert.That(html, Does.Contain("Titled content"));
                Assert.That(html, Does.Contain("aria-label=\"پنجره سفارشی\""));
                Assert.That(CountOccurrences(html, "class=\"bui-v3-dialog-description\""), Is.EqualTo(2));
            });
        });
    }

    [Test]
    public async Task LegacyDialogWithoutV3OptInKeepsOriginalUnnamedAndNoKeyboardAttributes()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            _ = services.GetRequiredService<IDialogService>().ShowAsync(TextContent("Legacy default behavior"));
            await container.QuiescenceTask;

            var html = container.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(html, Does.Contain("Legacy default behavior"));
                Assert.That(html, Does.Not.Contain("role=\"dialog\""));
                Assert.That(html, Does.Not.Contain("aria-modal=\"true\""));
                Assert.That(html, Does.Not.Contain("aria-labelledby="));
                Assert.That(html, Does.Not.Contain("aria-describedby="));
                Assert.That(html, Does.Not.Contain("data-bui-v3-keyboard-modal"));
                Assert.That(html, Does.Not.Contain("bui-v3-dialog-description"));
            });
        });
    }

    [Test]
    public async Task LegacyDialogHasNoImplicitDescriptionMarkup()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            _ = services.GetRequiredService<IDialogService>().ShowAsync(TextContent("Legacy content"));
            await container.QuiescenceTask;
            var html = container.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(html, Does.Not.Contain("aria-describedby="));
                Assert.That(html, Does.Not.Contain("bui-v3-dialog-description"));
            });
        });
    }
    [Test]
    public async Task PageLocalV3DialogMustCompletePendingResultWhenHostIsDisposed()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?>? pending = null;
        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<DialogContainer>();
                pending = services.GetRequiredService<IDialogService>().ShowAsync(
                    TextContent("Navigate away with pending v3 Dialog"),
                    new DialogConfiguration(modal: true)
                    {
                        AccessibleName = "Route-local active Dialog",
                        EnableModalKeyboard = true
                    });
                await container.QuiescenceTask;
                Assert.That(pending.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }

        Assert.That(pending, Is.Not.Null);
        Assert.That(pending!.IsCompleted, Is.True,
            "When the route-local DialogContainer is disposed, an awaited opted-in Dialog task must not hang.");
        Assert.That((object?)await pending, Is.Null);
    }
    [Test]
    public async Task PageLocalHostDisposalCompletesAllOptInResultsAndLeavesLegacyContractAlone()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?>? named = null, keyboardOnly = null, legacy = null;
        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<DialogContainer>();
                var dialogService = services.GetRequiredService<IDialogService>();
                named = dialogService.ShowAsync(TextContent("Named"), new DialogConfiguration { AccessibleName = "Name" });
                keyboardOnly = dialogService.ShowAsync(TextContent("Keyboard"), new DialogConfiguration(modal: true) { AccessibleName = "Keyboard", EnableModalKeyboard = true });
                legacy = dialogService.ShowAsync(TextContent("Legacy"));
                await container.QuiescenceTask;
                Assert.That(named.IsCompleted || keyboardOnly.IsCompleted || legacy.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }

        Assert.Multiple(() =>
        {
            Assert.That(named!.IsCompletedSuccessfully, Is.True);
            Assert.That(keyboardOnly!.IsCompletedSuccessfully, Is.True);
            Assert.That(legacy!.IsCompleted, Is.False,
                "Existing v2 non-opt-in lifetime behavior must not change on the isolated research branch.");
        });
        Assert.That((object?)await named!, Is.Null);
        Assert.That((object?)await keyboardOnly!, Is.Null);
    }

    [Test]
    public async Task AccessibleDescriptionRequiresAccessibleNameOnBothPublicServicePaths()
    {
        await using var services = CreateServices();
        var service = services.GetRequiredService<IDialogService>();

        Assert.Throws<ArgumentException>(() => service.ShowAsync(
            TextContent("Direct config without name"),
            new DialogConfiguration { AccessibleDescription = "Description without name" }));

        Assert.Throws<ArgumentException>(() => service.ShowAsync<EmptyDialogBody>(
            "Builder without name", null,
            options => options.SetAccessibleDescription("Description without name")));
    }

    [Test]
    public async Task BuilderCanOmitCloseLabelOnlyWhenCloseButtonIsHidden()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var service = services.GetRequiredService<IDialogService>();

            Assert.Throws<ArgumentException>(() => service.ShowAsync<EmptyDialogBody>(
                "Named with visible close", null,
                options => options.SetAccessibleDialog("Named dialog")));

            _ = service.ShowAsync<EmptyDialogBody>(
                "Named without close", null,
                options => options.SetCloseButton(false).SetAccessibleDialog("Named dialog"));
            await container.QuiescenceTask;

            var html = container.ToHtmlString();
            Assert.That(html, Does.Contain("aria-labelledby="));
            Assert.That(html, Does.Not.Contain("aria-label=\"\""));
        });
    }

    [Test]
    public async Task PageLocalHostDisposalCompletesReturnFocusOnlyOptInResult()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?>? pending = null;
        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<DialogContainer>();
                pending = services.GetRequiredService<IDialogService>().ShowAsync(
                    TextContent("Return focus only"),
                    new DialogConfiguration { ReturnFocusTargetId = "dialog-launcher" });
                await container.QuiescenceTask;
                Assert.That(pending.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }

        Assert.That(pending, Is.Not.Null);
        Assert.That(pending!.IsCompletedSuccessfully, Is.True,
            "A route-local host must complete a return-focus-only opt-in task during disposal.");
        Assert.That((object?)await pending, Is.Null);
    }

    [Test]
    public async Task ThemeScopeIsAppliedToDetachedDialogWrapperWithoutChangingHost()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DialogContainer>();
            var service = services.GetRequiredService<IDialogService>();
            _ = service.ShowAsync(
                TextContent("Scoped RTL dialog"),
                new DialogConfiguration
                {
                    ThemeScope = new PortalThemeScope("dark", "rtl", "compact", true, "word")
                });
            await container.QuiescenceTask;

            var markup = container.ToHtmlString();
            var wrapperStart = markup.IndexOf("<div class=\"dialog-wrapper\"", StringComparison.Ordinal);
            Assert.That(wrapperStart, Is.GreaterThanOrEqualTo(0), markup);
            var wrapperEnd = markup.IndexOf('>', wrapperStart);
            Assert.That(wrapperEnd, Is.GreaterThan(wrapperStart), markup);
            var wrapper = markup[wrapperStart..(wrapperEnd + 1)];

            Assert.Multiple(() =>
            {
                Assert.That(wrapper, Does.Contain("data-bui-theme=\"dark\""));
                Assert.That(wrapper, Does.Contain("data-bui-brand=\"word\""));
                Assert.That(wrapper, Does.Contain("data-density=\"compact\""));
                Assert.That(wrapper, Does.Contain("dir=\"rtl\""));
                Assert.That(wrapper, Does.Contain("data-bui-v3-tokens=\"\""));
                Assert.That(markup, Does.Contain("Scoped RTL dialog"));
                Assert.That(markup, Does.Not.Contain("<html"));
            });
        });
    }

    private DialogContainer? _capturedContainer;

    private sealed class DialogContainerHost : ComponentBase
    {
        [Parameter] public Action<DialogContainer>? Capture { get; set; }
        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DialogContainer>(0);
            builder.AddComponentReferenceCapture(1, instance => Capture?.Invoke((DialogContainer)instance));
            builder.CloseComponent();
        }
    }

    public sealed class EmptyDialogBody : ComponentBase { }
    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();

        return services.BuildServiceProvider();
    }

    private static RenderFragment TextContent(string text)
    {
        return builder => builder.AddContent(0, text);
    }

    private static int CountOccurrences(string value, string search)
    {
        return (value.Length - value.Replace(search, string.Empty).Length) / search.Length;
    }
    [Test]
    public async Task ClosingDialogNotifiesOnlyOnceWhenBothAnimationsEnd()
    {
        var dialog = new Dialog();
        typeof(Dialog).GetField("_hiding", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .SetValue(dialog, true);

        var closeCount = 0;
        typeof(Dialog).GetField("<OnClose>k__BackingField", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!.SetValue(dialog, EventCallback.Factory.Create<dynamic?>(
            this,
            _ =>
            {
                closeCount++;
                return Task.CompletedTask;
            }));

        var handler = typeof(Dialog).GetMethod(
            "AnimationEndedHandler",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;

        await (Task)handler.Invoke(dialog, null)!;
        await (Task)handler.Invoke(dialog, null)!;

        Assert.That(closeCount, Is.EqualTo(1), "The fade and scale animation events must complete the Dialog only once.");
    }
}
