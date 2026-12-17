using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class ActionCardGroupRenderSemanticsTests
{
    [Test]
    public void ActionCardGroupExposesOnlyItsSourceBackedChildContentParameter()
    {
        var directParameters = typeof(ActionCardGroup)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(directParameters, Has.Length.EqualTo(1));
            Assert.That(directParameters[0].Name, Is.EqualTo(nameof(ActionCardGroup.ChildContent)));
            Assert.That(directParameters[0].PropertyType, Is.EqualTo(typeof(RenderFragment)));
            Assert.That(directParameters[0].GetValue(new ActionCardGroup()), Is.Null);
        });
    }

    [Test]
    public async Task ActionCardGroupProtectsItsRoleAndPreservesCallerAriaDirectionAndDataAttributes()
    {
        var markup = await RenderActionCardGroupAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCardGroup.ChildContent)] = Content("Named grouped content"),
            [nameof(ActionCardGroup.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "settings-group",
                ["role"] = "toolbar",
                ["aria-labelledby"] = "settings-heading",
                ["dir"] = "rtl",
                ["lang"] = "fa-IR",
                ["data-testid"] = "action-card-group"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Not.Contain("role=\"toolbar\""));
            Assert.That(markup, Does.Contain("id=\"settings-group\""));
            Assert.That(markup, Does.Contain("aria-labelledby=\"settings-heading\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa-IR\""));
            Assert.That(markup, Does.Contain("data-testid=\"action-card-group\""));
            Assert.That(markup, Does.Contain("Named grouped content"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task ActionCardGroupPreservesNativeChildActionAndDisclosureOrder()
    {
        var markup = await RenderActionCardGroupAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCardGroup.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<ActionCard>(0);
                builder.AddAttribute(1, nameof(ActionCard.Title), "Primary action");
                builder.AddAttribute(2, nameof(ActionCard.OnClick),
                    EventCallback.Factory.Create(new object(), () => Task.CompletedTask));
                builder.AddAttribute(3, nameof(ActionCard.ChildContent), Content("Action details"));
                builder.CloseComponent();

                builder.OpenComponent<ActionCard>(4);
                builder.AddAttribute(5, nameof(ActionCard.Title), "Navigate");
                builder.AddAttribute(6, nameof(ActionCard.Href), "/workspace");
                builder.AddAttribute(7, nameof(ActionCard.ChildContent), Content("Navigation details"));
                builder.CloseComponent();
            })
        });

        var firstCard = markup.IndexOf("Primary action", StringComparison.Ordinal);
        var secondCard = markup.IndexOf("Navigate", StringComparison.Ordinal);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("class=\"disclosure-trigger\""));
            Assert.That(markup, Does.Contain("href=\"/workspace\""));
            Assert.That(firstCard, Is.GreaterThanOrEqualTo(0));
            Assert.That(secondCard, Is.GreaterThan(firstCard));
            Assert.That(markup.Split("class=\"bui-action-card ", StringSplitOptions.None).Length - 1,
                Is.EqualTo(2));
        });
    }

    [Test]
    public async Task EmptyActionCardGroupRemainsAValidNonInteractiveGroup()
    {
        var markup = await RenderActionCardGroupAsync(new Dictionary<string, object?>());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("class=\"bui-action-card-group "));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-expanded"));
        });
    }

    private static async Task<string> RenderActionCardGroupAsync(Dictionary<string, object?> parameters)
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ActionCardGroup>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }
    private static RenderFragment Content(string text) => builder => builder.AddContent(0, text);

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
