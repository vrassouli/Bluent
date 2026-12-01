using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class TagRenderSemanticsTests
{
    [Test]
    public async Task StaticTagHasNoImplicitInteractionAndUsesAutomaticTextDirection()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Approved"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-tag"));
            Assert.That(markup, Does.Contain("<span class=\"title\" dir=\"auto\">Approved</span>"));
            Assert.That(markup, Does.Not.Contain("<button"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("aria-live="));
        });
    }

    [Test]
    public async Task LeadingIconIsDecorativeAndDoesNotReplaceTheTextName()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Ready",
            [nameof(Tag.Icon)] = IconDefinition.FromCss("bui-icon-checkmark")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-icon-checkmark"));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain(">Ready</span>"));
        });
    }

    [Test]
    public async Task DismissibleTagRendersNamedNativeDismissButton()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Assigned to me",
            [nameof(Tag.Dismissable)] = true
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-label=\"Dismiss Assigned to me\""));
            Assert.That(markup, Does.Contain("title=\"Dismiss Assigned to me\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(1));
        });
    }

    [Test]
    public async Task CallerProvidedDismissAccessibleNameWins()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Finance",
            [nameof(Tag.Dismissable)] = true,
            [nameof(Tag.DismissButtonAriaLabel)] = "Remove finance filter"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Remove finance filter\""));
            Assert.That(markup, Does.Contain("title=\"Remove finance filter\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Dismiss Finance\""));
        });
    }

    [Test]
    public async Task PersianCultureUsesLocalizedDismissAccessibleName()
    {
        var originalCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var markup = await RenderTagAsync(new Dictionary<string, object?>
            {
                [nameof(Tag.Title)] = "فیلتر فعال",
                [nameof(Tag.Dismissable)] = true
            });

            Assert.That(System.Net.WebUtility.HtmlDecode(markup), Does.Contain("aria-label=\"حذف برچسب فیلتر فعال\""));
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalCulture;
        }
    }

    [Test]
    public async Task InteractionTagUsesIndependentSiblingButtons()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Assigned",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Tag.Dismissable)] = true
        });

        Assert.Multiple(() =>
        {
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(2));
            Assert.That(markup, Does.Contain("<button class=\"content\" type=\"button\""));
            Assert.That(markup, Does.Contain("<button class=\"dismiss\""));
            Assert.That(markup, Does.Contain("aria-label=\"Dismiss Assigned\""));
            Assert.That(markup, Does.Not.Contain("<button class=\"content\" type=\"button\"><button"));
        });
    }

    [Test]
    public async Task DisabledAttributeDisablesBothActions()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Locked",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Tag.Dismissable)] = true,
            [nameof(Tag.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-tag disabled"));
            Assert.That(markup, Does.Contain("<button class=\"content\" type=\"button\" disabled>"));
            Assert.That(markup, Does.Contain("<button class=\"dismiss\" type=\"button\" disabled"));
            Assert.That(CountOccurrences(markup, " disabled"), Is.GreaterThanOrEqualTo(3));
        });
    }

    [Test]
    public async Task TooltipAddsRootTabStopAndExplicitTabIndexTakesPrecedence()
    {
        var defaultTabIndex = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "More information",
            [nameof(Tag.Tooltip)] = "Additional details"
        });
        var explicitTabIndex = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "More information",
            [nameof(Tag.Tooltip)] = "Additional details",
            [nameof(Tag.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["tabindex"] = "-1"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(defaultTabIndex, Does.Contain("tabindex=\"0\""));
            Assert.That(explicitTabIndex, Does.Contain("tabindex=\"-1\""));
            Assert.That(explicitTabIndex, Does.Not.Contain("tabindex=\"0\""));
        });
    }

    [Test]
    public async Task AdditionalAttributesAndInheritedRootPropertiesArePreserved()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Saved",
            
            [nameof(Tag.Class)] = "custom-class",
            [nameof(Tag.Style)] = "margin-inline: 4px",
            [nameof(Tag.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "saved-tag",
                ["aria-label"] = "Saved filter",
                ["data-testid"] = "saved-tag"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"saved-tag\""));
            Assert.That(markup, Does.Contain("custom-class"));
            Assert.That(markup, Does.Contain("style=\"margin-inline: 4px\""));
            Assert.That(markup, Does.Contain("aria-label=\"Saved filter\""));
            Assert.That(markup, Does.Contain("data-testid=\"saved-tag\""));
        });
    }

    [Test]
    public async Task ClickAndDismissCallbacksRemainIndependentAndRespectDisabledState()
    {
        var clicked = 0;
        var dismissed = 0;
        var tag = new Tag();
        SetParameter(tag, nameof(Tag.OnClick), EventCallback.Factory.Create(this, () => clicked++));
        SetParameter(tag, nameof(Tag.OnDismiss), EventCallback.Factory.Create(this, () => dismissed++));
        SetParameter(tag, nameof(Tag.Dismissable), true);

        await tag.HandlePrimaryAction();
        await tag.HandleDismiss();

        Assert.Multiple(() =>
        {
            Assert.That(clicked, Is.EqualTo(1));
            Assert.That(dismissed, Is.EqualTo(1));
        });

        SetParameter(tag, nameof(Tag.AdditionalAttributes), new Dictionary<string, object> { ["disabled"] = true });
        await tag.HandlePrimaryAction();
        await tag.HandleDismiss();

        Assert.Multiple(() =>
        {
            Assert.That(clicked, Is.EqualTo(1));
            Assert.That(dismissed, Is.EqualTo(1));
        });
    }

    [Test]
    public void PublicApiPreservesLegacyParametersAndAddsOnlyTheDismissNameOverride()
    {
        Assert.Multiple(() =>
        {
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.Title))!.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.Dismissable))!.PropertyType, Is.EqualTo(typeof(bool)));
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.Icon))!.PropertyType, Is.EqualTo(typeof(IconDefinition?)));
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.OnClick))!.PropertyType, Is.EqualTo(typeof(EventCallback)));
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.OnDismiss))!.PropertyType, Is.EqualTo(typeof(EventCallback)));
            Assert.That(typeof(Tag).GetProperty(nameof(Tag.DismissButtonAriaLabel))!.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(Tag).GetProperty("ChildContent"), Is.Null);
        });
    }

    [Test]
    public async Task PrimaryActionWithoutDismissalRendersOneNativeButton()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Open details",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask)
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain(">Open details</span>"));
            Assert.That(markup, Does.Not.Contain("class=\"dismiss\""));
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(1));
        });
    }

    [Test]
    public async Task DismissibleTooltipUsesTheNativeButtonAsItsOnlyFocusStop()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Dismissable tooltip",
            [nameof(Tag.Dismissable)] = true,
            [nameof(Tag.Tooltip)] = "The entire tag is the tooltip trigger."
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("aria-label=\"Dismiss Dismissable tooltip\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(1));
        });
    }

    [Test]
    public async Task InteractionTagTooltipKeepsASeparateRootFocusTarget()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Open or dismiss",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Tag.Dismissable)] = true,
            [nameof(Tag.Tooltip)] = "Details for this selected value."
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(2));
            Assert.That(markup, Does.Contain("aria-label=\"Dismiss Open or dismiss\""));
        });
    }

    [Test]
    public async Task DisabledInteractionTagDisablesBothNativeButtons()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Locked interaction",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Tag.Dismissable)] = true,
            [nameof(Tag.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(CountOccurrences(markup, "<button"), Is.EqualTo(2));
            Assert.That(CountOccurrences(markup, "disabled"), Is.GreaterThanOrEqualTo(2));
            Assert.That(markup, Does.Contain("aria-label=\"Dismiss Locked interaction\""));
        });
    }
    [Test]
    public async Task PrimaryActionPreservesCallerAccessibleNameAndTitleAttributes()
    {
        var markup = await RenderTagAsync(new Dictionary<string, object?>
        {
            [nameof(Tag.Title)] = "Open details",
            [nameof(Tag.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Tag.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Open customer details",
                ["title"] = "Open the selected customer record"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Open customer details\""));
            Assert.That(markup, Does.Contain("title=\"Open the selected customer record\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"\""));
        });
    }
    private static async Task<string> RenderTagAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Tag>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static void SetParameter(Tag tag, string propertyName, object value)
        => typeof(Tag).GetProperty(propertyName)!.SetValue(tag, value);

    private static int CountOccurrences(string value, string needle)
    {
        var count = 0;
        var start = 0;
        while ((start = value.IndexOf(needle, start, StringComparison.Ordinal)) >= 0)
        {
            count++;
            start += needle.Length;
        }

        return count;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}





