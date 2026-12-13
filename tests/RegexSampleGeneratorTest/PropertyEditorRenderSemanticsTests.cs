using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Services.Abstractions;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
namespace RegexSampleGeneratorTest;
public sealed class PropertyEditorRenderSemanticsTests
{
    [Test] public void PublicParameterSurfaceRemainsExplicit()
    {
        var parameters = typeof(PropertyEditor).GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly).Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null).Select(property => property.Name).ToArray();
        Assert.That(parameters, Is.EquivalentTo(new[] { "LabelWidth", "EditorRootObject", "Object", "Categorize", "PropertyUpdated", "CommandManager" }));
    }
    [Test] public void PreviouslyPublicSimpleTypeHelperRetainsItsInstanceSignature()
    {
        var method = typeof(Bluent.UI.Components.PropertyEditorComponent.Internal.PropertyEditorItem)
            .GetMethod("IsSimpleType", BindingFlags.Instance | BindingFlags.Public, [typeof(Type)]);
        Assert.That(method, Is.Not.Null);
        Assert.That(method!.ReturnType, Is.EqualTo(typeof(bool)));
    }
    [Test] public async Task NullRootAndObjectWithNoBrowsablePropertiesHaveDistinctEmptyStates()
    {
        var nullMarkup = await RenderAsync(null); var emptyMarkup = await RenderAsync(new EmptyModel());
        Assert.Multiple(() => { Assert.That(nullMarkup, Does.Contain("No object is selected.")); Assert.That(nullMarkup, Does.Not.Contain("No editable properties are available.")); Assert.That(emptyMarkup, Does.Contain("No editable properties are available.")); });
    }
    [Test] public async Task ReflectionUsesDisplayMetadataFiltersHiddenAndIndexerPropertiesAndKeepsReadonlyValuesVisible()
    {
        var markup = await RenderAsync(new ReflectionModel(), categorize: false);
        Assert.Multiple(() => { Assert.That(markup, Does.Contain("Customer name")); Assert.That(markup, Does.Contain("Read-only reference")); Assert.That(markup, Does.Contain("REF-483")); Assert.That(markup, Does.Not.Contain("Hidden internal marker")); Assert.That(markup, Does.Not.Contain("Indexer only")); Assert.That(markup, Does.Contain("for=\"")); Assert.That(markup, Does.Contain("id=\"")); });
    }
    [Test] public async Task NumericEditorGenericConstraintIsNotRenderedAsVisibleMarkup()
    {
        var markup = await RenderAsync(new NumericModel(), categorize: false);
        Assert.That(markup, Does.Not.Contain("where TValue : struct"));
        Assert.That(markup, Does.Contain("Count"));
    }
    [Test] public async Task ReadonlyValuesUseTheCurrentCultureForFormatting()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        var originalUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("fr-FR");
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fr-FR");
            var markup = await RenderAsync(new CultureModel(), categorize: false);
            Assert.That(markup, Does.Contain("1234,5"));
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
            CultureInfo.CurrentUICulture = originalUiCulture;
        }
    }
    [Test] public async Task NestedNullObjectAndNullCollectionRenderTheirOwnStatusMessages()
    {
        var markup = await RenderAsync(new NestedModel(), categorize: false);
        Assert.Multiple(() => { Assert.That(markup, Does.Contain("Shipping address")); Assert.That(markup, Does.Contain("No value is set.")); Assert.That(markup, Does.Contain("Collection value is null.")); });
    }
    [Test] public async Task NestedEditorsInheritTheRootObjectUnlessAnExplicitRootIsSupplied()
    {
        var root = new RootModel { Name = "root-fallback", Child = new RootChild() };
        var fallbackMarkup = await RenderAsync(root, provider: new RootProbeProvider());
        var explicitRoot = new RootModel { Name = "explicit-root" }; root.Name = "child-owner";
        var explicitMarkup = await RenderAsync(root, editorRootObject: explicitRoot, provider: new RootProbeProvider());
        Assert.Multiple(() => { Assert.That(fallbackMarkup, Does.Contain("data-root-name=\"root-fallback\"")); Assert.That(explicitMarkup, Does.Contain("data-root-name=\"explicit-root\"")); });
    }
    private static async Task<string> RenderAsync(object? model, bool categorize = true, object? editorRootObject = null, IPropertyEditorProvider? provider = null)
    {
        var services = new ServiceCollection(); services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance); services.AddSingleton<IJSRuntime, NoOpJsRuntime>(); services.AddBluentUI(); if (provider is not null) services.AddSingleton(provider);
        await using var serviceProvider = services.BuildServiceProvider(); await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        return await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = new Dictionary<string, object?> { [nameof(PropertyEditor.Object)] = model, [nameof(PropertyEditor.Categorize)] = categorize };
            if (editorRootObject is not null) parameters[nameof(PropertyEditor.EditorRootObject)] = editorRootObject;
            var component = await renderer.RenderComponentAsync<PropertyEditor>(ParameterView.FromDictionary(parameters)); await component.QuiescenceTask; return component.ToHtmlString();
        });
    }
    private sealed class EmptyModel { [Browsable(false)] public string Hidden { get; set; } = "hidden"; }
    private sealed class ReflectionModel
    {
        [DisplayName("Customer name"), System.ComponentModel.Category("General")] public string Name { get; set; } = "Ada Lovelace";
        [Browsable(false), DisplayName("Hidden internal marker")] public string Secret { get; set; } = "do-not-render";
        [ReadOnly(true), DisplayName("Read-only reference")] public string Reference => "REF-483";
        [DisplayName("Indexer only")] public string this[int index] => $"Item {index}";
    }
    private sealed class NumericModel { public int Count { get; set; } = 3; }
    private sealed class CultureModel { [ReadOnly(true)] public decimal Amount => 1234.5m; }
    private sealed class NestedModel { [DisplayName("Shipping address")] public Address? Address { get; set; } [DisplayName("Attachments")] public List<string>? Attachments { get; set; } }
    private sealed class Address { public string City { get; set; } = "London"; }
    private sealed class RootModel { public string Name { get; set; } = string.Empty; public RootChild Child { get; set; } = new(); }
    private sealed class RootChild { public string Probe { get; set; } = "child"; }
    private sealed class RootProbeProvider : IPropertyEditorProvider { public Type? GetEditorComponentType(PropertyInfo propertyInfo) => propertyInfo.Name == nameof(RootChild.Probe) ? typeof(RootContextProbe) : null; }
    private sealed class RootContextProbe : ComponentBase
    {
        [Parameter] public PropertyInfo Property { get; set; } = null!; [Parameter] public object Object { get; set; } = null!; [Parameter] public int LabelWidth { get; set; } [Parameter] public EventCallback ValueUpdated { get; set; }
        [CascadingParameter(Name = "EditorRootObject")] public object? Root { get; set; }
        protected override void BuildRenderTree(RenderTreeBuilder builder) { builder.OpenElement(0, "output"); builder.AddAttribute(1, "data-root-name", (Root as RootModel)?.Name ?? "missing-root"); builder.AddContent(2, Property.GetValue(Object)?.ToString()); builder.CloseElement(); }
    }
    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
