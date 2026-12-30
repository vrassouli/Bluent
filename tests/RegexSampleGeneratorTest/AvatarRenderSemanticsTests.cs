using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public class AvatarRenderSemanticsTests
{
    [Test]
    public async Task StaticNamedAvatarUsesImageSemanticsAndDoesNotEnterTabOrder()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<div "));
            Assert.That(markup, Does.Contain("class=\"bui-avatar"));
            Assert.That(markup, Does.Contain("role=\"img\""));
            Assert.That(markup, Does.Contain("aria-label=\"Vahid Rassouli\""));
            Assert.That(markup, Does.Contain("VR"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("onclick="));
        });
    }

    [Test]
    public async Task StaticAvatarWithoutMeaningfulNameIsDecorative()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Icon)] = FluentIcons.People
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("role=\"img\""));
            Assert.That(markup, Does.Not.Contain("aria-label="));
            Assert.That(markup, Does.Contain("bui-icon"));
        });
    }

    [Test]
    public async Task ExplicitAriaLabelWinsOverNameAndLabelledByIsPreserved()
    {
        var named = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Current account"
            }
        });
        var labelledBy = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-labelledby"] = "profile-name"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(named, Does.Contain("aria-label=\"Current account\""));
            Assert.That(named, Does.Not.Contain("aria-label=\"Vahid Rassouli\""));
            Assert.That(labelledBy, Does.Contain("aria-labelledby=\"profile-name\""));
            Assert.That(labelledBy, Does.Not.Contain("aria-label="));
        });
    }

    [Test]
    public async Task LoadedImageIsTheOnlyRenderedIdentityLayerAndIsDecorative()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.ImageSource)] = "/assets/avatar.jpg",
            [nameof(Avatar.Icon)] = FluentIcons.People
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<img "));
            Assert.That(markup, Does.Contain("src=\"/assets/avatar.jpg\""));
            Assert.That(markup, Does.Contain("alt=\"\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("class=\"initials\""));
            Assert.That(markup, Does.Not.Contain("class=\"icon"));
            Assert.That(markup, Does.Contain("aria-label=\"Vahid Rassouli\""));
        });
    }

    [Test]
    public async Task ExplicitInitialsWinOverNameAndTypedIcon()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.Initials)] = "XY",
            [nameof(Avatar.Icon)] = FluentIcons.People
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"initials\""));
            Assert.That(markup, Does.Contain(">XY</span>"));
            Assert.That(markup, Does.Not.Contain("class=\"icon"));
            Assert.That(markup, Does.Not.Contain("<img "));
        });
    }

    [Test]
    public async Task TypedIconIsUsedWhenNoImageOrInitialsAreAvailable()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Icon)] = FluentIcons.People
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-icon"));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("class=\"empty\""));
        });
    }

    [Test]
    public async Task EmptyAvatarRendersNeutralDecorativeMarker()
    {
        var markup = await RenderAvatarAsync([]);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"empty\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("role=\"img\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task ClickableAvatarUsesNativeButtonSemantics()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask)
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<button "));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-label=\"Vahid Rassouli\""));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
        });
    }

    [Test]
    public async Task TooltipMakesNamedStaticAvatarKeyboardReachable()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.Tooltip)] = "Open profile"
        });

        Assert.That(markup, Does.Contain("tabindex=\"0\""));
    }

    [Test]
    public async Task CallerTabIndexOverridesTooltipDefault()
    {
        var markup = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Name)] = "Vahid Rassouli",
            [nameof(Avatar.Tooltip)] = "Open profile",
            [nameof(Avatar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["tabindex"] = "-1"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Contain("tabindex=\"0\""));
        });
    }

    [Test]
    public async Task CanonicalSeparatorWinsAndLegacySeparatorRemainsSupported()
    {
        var canonical = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Initials)] = "VR",
            [nameof(Avatar.InitialsSeparator)] = ".",
            ["InitialsSeperator"] = "-"
        });
        var legacy = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Initials)] = "VR",
            ["InitialsSeperator"] = "-"
        });

        Assert.Multiple(() =>
        {
            Assert.That(canonical, Does.Contain(">V.R</span>"));
            Assert.That(canonical, Does.Not.Contain(">V-R</span>"));
            Assert.That(legacy, Does.Contain(">V-R</span>"));
            Assert.That(typeof(Avatar).GetProperty("InitialsSeperator")!
                .GetCustomAttributes(typeof(ObsoleteAttribute), inherit: true), Is.Not.Empty);
        });
    }

    [Test]
    public async Task ColorTakesPrecedenceOverAutoColorAndAllLegacySizesRemainAvailable()
    {
        var explicitColor = await RenderAvatarAsync(new Dictionary<string, object?>
        {
            [nameof(Avatar.Initials)] = "VR",
            [nameof(Avatar.Color)] = ColorPalette.Red,
            [nameof(Avatar.AutoColor)] = true
        });

        Assert.Multiple(() =>
        {
            Assert.That(explicitColor, Does.Contain("color-red-2"));
            Assert.That(explicitColor, Does.Contain("bg-red-2"));
            Assert.That(Enum.GetValues<AvatarSize>(), Has.Length.EqualTo(14));
            Assert.That(Enum.GetValues<AvatarShape>(), Is.EqualTo(new[] { AvatarShape.Circle, AvatarShape.Square }));
        });
    }

[Test]
    public async Task ImageErrorRevealsFallbackAndNewSourceResetsFailureState()
    {
        var avatar = new Avatar();
        SetParameter(avatar, nameof(Avatar.Name), "Vahid Rassouli");
        SetParameter(avatar, nameof(Avatar.ImageSource), "/assets/missing.jpg");
        var showImage = typeof(Avatar).GetProperty("ShowImage", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
        var showInitials = typeof(Avatar).GetProperty("ShowInitials", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;

        Assert.That(showImage.GetValue(avatar), Is.True);
        avatar.HandleImageError(EventArgs.Empty);
        Assert.Multiple(() =>
        {
            Assert.That(showImage.GetValue(avatar), Is.False);
            Assert.That(showInitials.GetValue(avatar), Is.True);
        });

        SetParameter(avatar, nameof(Avatar.ImageSource), "/assets/recovered.jpg");
        typeof(Avatar).GetMethod("OnParametersSet", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .Invoke(avatar, null);

        Assert.That(showImage.GetValue(avatar), Is.True);
    }

    [Test]
    public void InteractiveAvatarWithoutAnAccessibleNameFailsFast()
    {
        Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await RenderAvatarAsync(new Dictionary<string, object?>
            {
                [nameof(Avatar.Icon)] = FluentIcons.People,
                [nameof(Avatar.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask)
            }));
    }

    [Test]
    public async Task ClickHandlerInvokesCallbackAndHonorsDisabledAttribute()
    {
        var calls = 0;
        var avatar = new Avatar();
        SetParameter(avatar, nameof(Avatar.OnClick), EventCallback.Factory.Create(this, () => calls++));

        await avatar.HandleClick(new Microsoft.AspNetCore.Components.Web.MouseEventArgs());
        SetParameter(avatar, nameof(Avatar.AdditionalAttributes), new Dictionary<string, object> { ["disabled"] = true });
        await avatar.HandleClick(new Microsoft.AspNetCore.Components.Web.MouseEventArgs());

        Assert.That(calls, Is.EqualTo(1));
    }
private static void SetParameter<T>(Avatar avatar, string propertyName, T value)
    {
        typeof(Avatar).GetProperty(propertyName, System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public)!
            .SetValue(avatar, value);
    }
    private static async Task<string> RenderAvatarAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Avatar>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }
}
