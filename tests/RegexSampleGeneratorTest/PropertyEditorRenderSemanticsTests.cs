using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using System.Text.RegularExpressions;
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
    [Test] public async Task RootObjectCascadeUsesTheRootModelUnlessAnExplicitRootIsSupplied()
    {
        var root = new RootModel { Name = "root-fallback", Probe = "root-probe", Child = new RootChild() };
        var fallbackMarkup = await RenderAsync(root, provider: new RootProbeProvider());
        var explicitRoot = new RootModel { Name = "explicit-root", Probe = "explicit-probe" };
        var explicitMarkup = await RenderAsync(root, editorRootObject: explicitRoot, provider: new RootProbeProvider());
        Assert.Multiple(() => { Assert.That(fallbackMarkup, Does.Contain("data-root-name=\"root-fallback\"")); Assert.That(explicitMarkup, Does.Contain("data-root-name=\"explicit-root\"")); });
    }
    [Test]
    public async Task NonNullComplexPropertiesStartCollapsedAndDoNotRenderNestedEditorSubtrees()
    {
        var model = new ComplexGroupsModel();
        var markup = await RenderAsync(model, categorize: false);
        var headers = Regex.Matches(markup, "<button(?<attrs>[^>]*)>(?<content>.*?)</button>", RegexOptions.Singleline)
            .Cast<Match>()
            .Where(match => match.Groups["content"].Value.Contains("Shipping address", StringComparison.Ordinal)
                || match.Groups["content"].Value.Contains("Billing profile", StringComparison.Ordinal))
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(headers, Has.Length.EqualTo(2), markup);
            Assert.That(headers.All(header => header.Groups["attrs"].Value.Contains("aria-expanded=\"false\"", StringComparison.Ordinal)), Is.True, markup);
            Assert.That(markup, Does.Contain("Address Info"));
            Assert.That(markup, Does.Contain("Billing Profile Info"));
            Assert.That(markup, Does.Not.Contain("42 Market Street"));
            Assert.That(markup, Does.Not.Contain("billing@example.test"));
            Assert.That(Regex.Matches(markup, "class=\"property-editor-nested\"").Count, Is.EqualTo(0), markup);
            Assert.That(markup, Does.Contain("class=\"action\""));
        });
    }

    [Test]
    public async Task NullAndReadonlyComplexPropertiesKeepTheirOwnActionRules()
    {
        var markup = await RenderAsync(new ComplexGroupsModel(), categorize: false);
        var emergencyHeader = Regex.Match(markup, "<div class=\"editor-row property-editor-complex-header\">(?<content>.*?)</div>", RegexOptions.Singleline);
        var auditTypeIndex = markup.IndexOf("<span class=\"property-editor-complex-type\">Audit Info</span>", StringComparison.Ordinal);
        var auditActionEnd = auditTypeIndex < 0 ? -1 : markup.IndexOf("</div>", auditTypeIndex, StringComparison.Ordinal);
        var auditActionContent = auditTypeIndex < 0 || auditActionEnd < 0 ? string.Empty : markup.Substring(auditTypeIndex, auditActionEnd - auditTypeIndex);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Emergency contact"));
            Assert.That(emergencyHeader.Success, Is.True, markup);
            Assert.That(emergencyHeader.Groups["content"].Value, Does.Contain("Create"));
            Assert.That(markup, Does.Contain("No value is set."));
            Assert.That(auditTypeIndex, Is.GreaterThanOrEqualTo(0), markup);
            Assert.That(auditActionContent, Does.Not.Contain("<button"), markup);
        });
    }
    [Test]
    public async Task BuiltInCollectionItemsRenderAsIndependentNativeDisclosuresWithSiblingActions()
    {
        var markup = await RenderAsync(new CollectionModel(), categorize: false);
        var disclosureButtons = Regex.Matches(markup, "<button[^>]*class=\"header-button\"[^>]*aria-expanded=\"false\"[^>]*aria-controls=\"([^\"]+)\"");

        Assert.Multiple(() =>
        {
            Assert.That(disclosureButtons, Has.Count.EqualTo(2));
            Assert.That(markup, Does.Contain("Checkpoint one"));
            Assert.That(markup, Does.Contain("Checkpoint two"));
            Assert.That(markup, Does.Contain("aria-level=\"4\""));
            Assert.That(markup, Does.Contain("Move item up"));
            Assert.That(markup, Does.Contain("Move item down"));
            Assert.That(markup, Does.Contain("Remove item"));
        });

        foreach (Match disclosureButton in disclosureButtons)
        {
            var panelId = disclosureButton.Groups[1].Value;
            Assert.That(markup, Does.Contain($"id=\"{panelId}\""));
        }

        Assert.That(markup, Does.Contain("class=\"action\""));
        Assert.That(markup, Does.Contain("property-editor-collection-panel"));
    }
    [Test]
    public async Task CollapsedBuiltInCollectionItemsDeferNestedPropertyEditors()
    {
        var markup = await RenderAsync(new CollectionModel(), categorize: false);
        var collectionDisclosureCount = Regex.Matches(markup, "<button[^>]*class=\\\"header-button\\\"[^>]*aria-expanded=\\\"false\\\"[^>]*aria-controls=").Count;

        Assert.Multiple(() =>
        {
            Assert.That(collectionDisclosureCount, Is.EqualTo(2));
            Assert.That(markup, Does.Contain("Checkpoint one"));
            Assert.That(markup, Does.Contain("Checkpoint two"));
            Assert.That(markup, Does.Not.Contain("Owner"));
        });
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
    private sealed class CollectionModel
    {
        public List<CollectionItem> Items { get; set; } = [new() { Name = "Checkpoint one" }, new() { Name = "Checkpoint two" }];
    }

    private sealed class CollectionItem
    {
        public CollectionItem() { }
        public string Name { get; set; } = string.Empty;
        public string Owner { get; set; } = string.Empty;
    }    private sealed class NestedModel { [DisplayName("Shipping address")] public Address? Address { get; set; } [DisplayName("Attachments")] public List<string>? Attachments { get; set; } }
    private sealed class ComplexGroupsModel
    {
        [DisplayName("Shipping address")] public AddressInfo ShippingAddress { get; set; } = new();
        [DisplayName("Billing profile")] public BillingProfileInfo BillingProfile { get; set; } = new();
        [DisplayName("Emergency contact")] public AddressInfo? EmergencyContact { get; set; }
        [DisplayName("Audit trail"), ReadOnly(true)] public AuditInfo Audit { get; set; } = new();
    }
    private sealed class AddressInfo { public string Street { get; set; } = "42 Market Street"; public string City { get; set; } = "Seattle"; public string PostalCode { get; set; } = "98101"; public ContactInfo Contact { get; set; } = new(); }
    private sealed class BillingProfileInfo { public string Email { get; set; } = "billing@example.test"; public string Account { get; set; } = "AC-1042"; public string TaxNumber { get; set; } = "TX-1042"; }
    private sealed class ContactInfo { public string Name { get; set; } = "Ada"; public string Phone { get; set; } = "+1 555 0100"; }
    private sealed class AuditInfo { public string CreatedBy { get; set; } = "system"; public string UpdatedBy { get; set; } = "auditor"; }
    private sealed class Address { public string City { get; set; } = "London"; }
    private sealed class RootModel { public string Name { get; set; } = string.Empty; public string Probe { get; set; } = string.Empty; public RootChild Child { get; set; } = new(); }
    private sealed class RootChild { public string Probe { get; set; } = "child"; }
    private sealed class RootProbeProvider : IPropertyEditorProvider { public Type? GetEditorComponentType(PropertyInfo propertyInfo) => propertyInfo.Name == nameof(RootModel.Probe) ? typeof(RootContextProbe) : null; }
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
