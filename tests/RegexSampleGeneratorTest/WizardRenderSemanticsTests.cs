using System.Globalization;
using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
namespace RegexSampleGeneratorTest;

public sealed class WizardRenderSemanticsTests
{
    [Test]
    public async Task WizardRendersAnOrderedProgressListAndOneCurrentStep()
    {
        var markup = await RenderWizardAsync();
        Assert.Multiple(() => { Assert.That(markup, Does.Contain("<ol class=\"steps\" aria-label=\"Progress\">")); Assert.That(Regex.Matches(markup, "<li[^>]*class=\\\"step-item").Count, Is.EqualTo(3)); Assert.That(Regex.Matches(markup, "aria-current=\\\"step\\\"").Count, Is.EqualTo(1)); Assert.That(markup, Does.Contain("aria-hidden=\"true\"")); });
    }
    [Test]
    public async Task StepPanelsRemainStableAndReferenceTheirProgressItems()
    {
        var markup = await RenderWizardAsync();
        var headers = Regex.Matches(markup, "<li[^>]*id=\"(?<id>[^\"]+)\"").Select(x => x.Groups["id"].Value).ToArray();
        var panels = Regex.Matches(markup, "<section[^>]*role=\"group\"[^>]*>").Select(x => x.Value).ToArray();
        Assert.That(headers, Has.Length.EqualTo(3)); Assert.That(panels, Has.Length.EqualTo(3));
        foreach (var panel in panels) { Assert.That(panel, Does.Contain("aria-labelledby=\"")); Assert.That(panel, Does.Contain("tabindex=\"-1\"")); }
        foreach (var header in headers) Assert.That(markup, Does.Contain($"aria-labelledby=\"{header}\""));
    }
    [Test]
    public async Task InactiveStepPanelIsHiddenAndActivePanelIsNot()
    {
        var markup = await RenderWizardAsync(currentStep: 1);
        var panels = Regex.Matches(markup, "<section[^>]*role=\"group\"[^>]*>").Select(x => x.Value).ToArray();
        Assert.That(panels, Has.Length.EqualTo(3)); Assert.That(panels.Count(x => x.Contains(" hidden")), Is.EqualTo(2), markup); Assert.That(panels.Count(x => Regex.IsMatch(x, "class=\"step current")), Is.EqualTo(1), markup);
    }
    [Test]
    public async Task StepNavigationUsesNativeButtonsOnlyWhenEnabled()
    {
        var plain = await RenderWizardAsync(); var navigable = await RenderWizardAsync(navigateOnStepClick: true);
        Assert.Multiple(() => { Assert.That(Regex.Matches(plain, "class=\"step-action\"").Count, Is.EqualTo(0)); Assert.That(Regex.Matches(plain, "class=\"step-static\"").Count, Is.EqualTo(3)); Assert.That(Regex.Matches(navigable, "<button[^>]*class=\"step-action\"").Count, Is.EqualTo(3)); Assert.That(navigable, Does.Contain("type=\"button\"")); });
    }

    [Test]
    public async Task HiddenProgressTitlesRemainAvailableToAssistiveTechnology()
    {
        var markup = await RenderWizardAsync(displayStepTitles: false);
        Assert.Multiple(() =>
        {
            Assert.That(Regex.Matches(markup, "class=\"title[^\"]*bui-wizard-visually-hidden").Count, Is.EqualTo(3));
            Assert.That(markup, Does.Contain("Step 1"));
            Assert.That(markup, Does.Contain("Step 2"));
            Assert.That(markup, Does.Contain("Step 3"));
        });
    }

    [Test]
    public async Task DeferredLoadingRetainsPanelShellButOmitsInactiveBody()
    {
        var markup = await RenderWizardAsync(deferredLoading: true);
        var panels = Regex.Matches(markup, "<section[^>]*role=\"group\"[^>]*>");
        Assert.Multiple(() => { Assert.That(panels.Count, Is.EqualTo(3)); Assert.That(markup, Does.Contain("Deferred payload 1")); Assert.That(markup, Does.Not.Contain("Deferred payload 2")); Assert.That(markup, Does.Not.Contain("Deferred payload 3")); });
    }
    [Test]
    public async Task EmptyWizardDoesNotExposeACurrentStepOrEnabledNextButton()
    {
        var markup = await RenderWizardAsync(includeSteps: false);
        Assert.That(markup, Does.Not.Contain("aria-current=\"step\""));
        Assert.That(Regex.Matches(markup, "<button[^>]*disabled").Count, Is.GreaterThanOrEqualTo(2));
    }

    [Test]
    public async Task NonZeroInitialCurrentStepSurvivesNestedStepRegistration()
    {
        var markup = await RenderWizardAsync(currentStep: 2);
        var current = Regex.Matches(markup, "aria-current=\\\"step\\\"");
        Assert.Multiple(() =>
        {
            Assert.That(current.Count, Is.EqualTo(1));
            Assert.That(markup, Does.Contain("class=\"step-item current\""));
            Assert.That(Regex.IsMatch(markup, "aria-labelledby=\"[^\"]+-step-2\""), Is.True);
        });
    }

    [Test]
    public async Task PersianResourcesLocalizeProgressLandmarkAndGeneratedStepTitle()
    {
        var markup = await RenderWizardAsync(cultureName: "fa-IR", unnamedFirstStep: true);
        Assert.Multiple(() =>
        {
            var decoded = System.Net.WebUtility.HtmlDecode(markup);
            Assert.That(decoded, Does.Contain("aria-label=\"مراحل\""));
            Assert.That(decoded, Does.Contain("گام 1"));
        });
    }

    [Test]
    public async Task DynamicInsertionAndRemovalReindexStepsAndPreserveActiveStepIdentity()
    {
        var wizard = new Wizard();
        typeof(Wizard).GetField("_disposed", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(wizard, true);
        var first = new WizardStep();
        var second = new WizardStep();
        var third = new WizardStep();
        int? firstIndex = null, secondIndex = null, thirdIndex = null;
        typeof(WizardStep).GetProperty(nameof(WizardStep.IndexChanged))!.SetValue(first, EventCallback.Factory.Create<int?>(this, (int? value) => firstIndex = value));
        typeof(WizardStep).GetProperty(nameof(WizardStep.IndexChanged))!.SetValue(second, EventCallback.Factory.Create<int?>(this, (int? value) => secondIndex = value));
        typeof(WizardStep).GetProperty(nameof(WizardStep.IndexChanged))!.SetValue(third, EventCallback.Factory.Create<int?>(this, (int? value) => thirdIndex = value));

        await AddStepAsync(wizard, first, null);
        await AddStepAsync(wizard, second, null);
        await AddStepAsync(wizard, third, null);
        typeof(Wizard).GetField("_currentStep", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(wizard, 1);

        var inserted = new WizardStep();
        await AddStepAsync(wizard, inserted, 0);
        Assert.Multiple(() =>
        {
            Assert.That(GetStepIndex(wizard, inserted), Is.EqualTo(0));
            Assert.That(GetStepIndex(wizard, first), Is.EqualTo(1));
            Assert.That(GetStepIndex(wizard, second), Is.EqualTo(2));
            Assert.That(GetStepIndex(wizard, third), Is.EqualTo(3));
            Assert.That(firstIndex, Is.EqualTo(1));
            Assert.That(secondIndex, Is.EqualTo(2));
            Assert.That(thirdIndex, Is.EqualTo(3));
            Assert.That(IsCurrentStep(wizard, second), Is.True);
        });

        await RemoveStepAsync(wizard, second);
        Assert.That(IsCurrentStep(wizard, third), Is.True);
        Assert.That(GetStepIndex(wizard, third), Is.EqualTo(2));
        await RemoveStepAsync(wizard, inserted);
        Assert.Multiple(() =>
        {
            Assert.That(GetStepIndex(wizard, first), Is.EqualTo(0));
            Assert.That(GetStepIndex(wizard, third), Is.EqualTo(1));
            Assert.That(IsCurrentStep(wizard, third), Is.True);
        });
        await RemoveStepAsync(wizard, third);
        Assert.That(IsCurrentStep(wizard, first), Is.True);
        await RemoveStepAsync(wizard, first);
        Assert.That(IsCurrentStep(wizard, first), Is.False);
    }


    [Test]
    public async Task NextAndPreviousAwaitConsumerCallbacksBeforeChangingTheActiveStep()
    {
        var wizard = new Wizard();
        InitializeUnrenderedWizard(wizard);
        var first = new WizardStep();
        var second = new WizardStep();
        await AddStepAsync(wizard, first, null);
        await AddStepAsync(wizard, second, null);

        var nextGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        SetParameter(wizard, nameof(Wizard.OnNext), EventCallback.Factory.Create(this, async () => await nextGate.Task));
        var nextTask = InvokePrivateTask(wizard, "NextHandler");
        Assert.Multiple(() =>
        {
            Assert.That(nextTask.IsCompleted, Is.False);
            Assert.That(IsCurrentStep(wizard, first), Is.True);
        });
        nextGate.SetResult();
        await nextTask;
        Assert.That(IsCurrentStep(wizard, second), Is.True);

        var previousGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        SetParameter(wizard, nameof(Wizard.OnPrevious), EventCallback.Factory.Create(this, async () => await previousGate.Task));
        var previousTask = InvokePrivateTask(wizard, "PreviousHandler");
        Assert.Multiple(() =>
        {
            Assert.That(previousTask.IsCompleted, Is.False);
            Assert.That(IsCurrentStep(wizard, second), Is.True);
        });
        previousGate.SetResult();
        await previousTask;
        Assert.That(IsCurrentStep(wizard, first), Is.True);
    }

    [Test]
    public async Task NavigationCallbackFailurePreventsTheStepTransition()
    {
        var wizard = new Wizard();
        InitializeUnrenderedWizard(wizard);
        var first = new WizardStep();
        var second = new WizardStep();
        await AddStepAsync(wizard, first, null);
        await AddStepAsync(wizard, second, null);
        SetParameter(wizard, nameof(Wizard.OnNext), EventCallback.Factory.Create(this, () => Task.FromException(new InvalidOperationException("Validation failed."))));

        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () => await InvokePrivateTask(wizard, "NextHandler"));
        Assert.That(exception!.Message, Is.EqualTo("Validation failed."));
        Assert.That(IsCurrentStep(wizard, first), Is.True);
    }

    [Test]
    public async Task DoneCallbackRunsOnlyOnTheLastStepWhenSubmitWhenDoneIsDisabled()
    {
        var wizard = new Wizard();
        InitializeUnrenderedWizard(wizard);
        var first = new WizardStep();
        var second = new WizardStep();
        await AddStepAsync(wizard, first, null);
        await AddStepAsync(wizard, second, null);
        typeof(Wizard).GetField("_currentStep", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(wizard, 1);
        var doneCount = 0;
        SetParameter(wizard, nameof(Wizard.OnDone), EventCallback.Factory.Create(this, () => { doneCount++; return Task.CompletedTask; }));

        await InvokePrivateTask(wizard, "NextHandler");
        Assert.That(doneCount, Is.EqualTo(1));
        Assert.That(IsCurrentStep(wizard, second), Is.True);

        SetParameter(wizard, nameof(Wizard.SubmitWhenDone), true);
        await InvokePrivateTask(wizard, "NextHandler");
        Assert.That(doneCount, Is.EqualTo(1));
    }

    [Test]
    public async Task WizardStepRejectsUseOutsideItsRequiredParent()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<WizardStep>(ParameterView.Empty);
                await component.QuiescenceTask;
            }));

        Assert.That(exception!.Message, Does.Contain("WizardStep"));
        Assert.That(exception.Message, Does.Contain("Wizard"));
    }

    [Test]
    public async Task DeferredStepMountsOnlyItsActiveChildAndKeepsTheOtherPanelShells()
    {
        var markup = await RenderWizardAsync(currentStep: 2, deferredLoading: true);
        var panels = Regex.Matches(markup, "<section[^>]*role=\"group\"[^>]*>").Select(x => x.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(panels, Has.Length.EqualTo(3));
            Assert.That(panels.Count(x => x.Contains(" hidden", StringComparison.Ordinal)), Is.EqualTo(2));
            Assert.That(markup, Does.Not.Contain("Deferred payload 1"));
            Assert.That(markup, Does.Not.Contain("Deferred payload 2"));
            Assert.That(markup, Does.Contain("Deferred payload 3"));
        });
    }

    [Test]
    public void WizardStepInheritsTheCommonAndTooltipComponentSurface()
    {
        var inherited = typeof(WizardStep).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Select(property => property.Name)
            .ToHashSet(StringComparer.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(inherited, Does.Contain("Id"));
            Assert.That(inherited, Does.Contain("Class"));
            Assert.That(inherited, Does.Contain("Style"));
            Assert.That(inherited, Does.Contain("AdditionalAttributes"));
            Assert.That(inherited, Does.Contain("Tooltip"));
            Assert.That(inherited, Does.Contain("TooltipContent"));
            Assert.That(inherited, Does.Contain("TooltipPlacement"));
            Assert.That(inherited, Does.Contain("TooltipAppearance"));
            Assert.That(inherited, Does.Contain("DisplayTooltipArrow"));
        });
    }

    [Test]
    public async Task DisposingWizardStepUnregistersItFromItsParent()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        WizardStep? step = null;
        Wizard? wizard = null;

        var childContent = (RenderFragment)(builder =>
        {
            builder.OpenComponent<WizardStep>(0);
            builder.AddAttribute(1, nameof(WizardStep.Title), "Disposable step");
            builder.AddComponentReferenceCapture(2, instance => step = (WizardStep)instance);
            builder.CloseComponent();
        });
        var wizardContent = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Wizard>(0);
            builder.AddAttribute(1, nameof(Wizard.ChildContent), childContent);
            builder.AddComponentReferenceCapture(2, instance => wizard = (Wizard)instance);
            builder.CloseComponent();
        });

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var hostParameters = new Dictionary<string, object?>
            {
                [nameof(CascadingValue<Wizard>.Value)] = new Wizard(),
                [nameof(CascadingValue<Wizard>.ChildContent)] = wizardContent
            };
            await renderer.RenderComponentAsync<CascadingValue<Wizard>>(ParameterView.FromDictionary(hostParameters));
        });

        Assert.That(step, Is.Not.Null);
        Assert.That(wizard, Is.Not.Null);
        Assert.That(GetStepIndex(wizard!, step!), Is.EqualTo(0));
        await renderer.Dispatcher.InvokeAsync(async () => await step!.DisposeAsync());
        Assert.That(GetStepIndex(wizard!, step!), Is.EqualTo(-1));
    }

    [Test]
    public void WizardAndWizardStepPreserveTheirExistingDirectParameterSurface()
    {
        Assert.Multiple(() => { Assert.That(GetDirectParameters(typeof(Wizard)), Is.EqualTo(new[] { "AllowNext", "AllowPrevious", "CanCancel", "ChildContent", "CurrentStep", "CurrentStepChanged", "DisplayNavigationButtons", "DisplayStepTitles", "LabelCancel", "LabelDone", "LabelNext", "LabelPrevious", "NavigateOnStepClick", "OnCancel", "OnDone", "OnNext", "OnPrevious", "Orientation", "StepTitleClass", "SubmitWhenDone" })); Assert.That(GetDirectParameters(typeof(WizardStep)), Is.EqualTo(new[] { "ChildContent", "DeferredLoading", "Index", "IndexChanged", "Title" })); });
    }
    [Test]
    public void WizardKeepsDisposalInheritedWithoutAddingANewPublicDeclaredMethod()
    {
        var declaredMethods = typeof(Wizard)
            .GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(method => !method.IsSpecialName)
            .Select(method => method.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();
        var disposalMethod = typeof(Wizard)
            .GetInterfaceMap(typeof(IAsyncDisposable))
            .TargetMethods
            .Single(method => method.Name.Contains("DisposeAsync", StringComparison.Ordinal));

        Assert.Multiple(() =>
        {
            Assert.That(declaredMethods, Is.EqualTo(new[] { "GetClasses" }));
            Assert.That(disposalMethod.IsPublic, Is.False);
        });
    }

    [Test]
    public void NavigationCallbacksKeepTheirExistingAwaitableEventCallbackTypes()
    {
        Assert.Multiple(() => { Assert.That(typeof(Wizard).GetProperty(nameof(Wizard.CurrentStepChanged))?.PropertyType, Is.EqualTo(typeof(EventCallback<int>))); Assert.That(typeof(Wizard).GetProperty(nameof(Wizard.OnNext))?.PropertyType, Is.EqualTo(typeof(EventCallback))); Assert.That(typeof(Wizard).GetProperty(nameof(Wizard.OnPrevious))?.PropertyType, Is.EqualTo(typeof(EventCallback))); Assert.That(typeof(Wizard).GetProperty(nameof(Wizard.OnDone))?.PropertyType, Is.EqualTo(typeof(EventCallback))); Assert.That(typeof(Wizard).GetProperty(nameof(Wizard.OnCancel))?.PropertyType, Is.EqualTo(typeof(EventCallback))); });
    }
    private static string[] GetDirectParameters(Type type) => type.GetProperties(BindingFlags.Instance | BindingFlags.Public).Where(p => p.DeclaringType == type && p.GetCustomAttribute<ParameterAttribute>() is not null).Select(p => p.Name).OrderBy(n => n, StringComparer.Ordinal).ToArray();
    private static async Task<string> RenderWizardAsync(int currentStep = 0, bool navigateOnStepClick = false, bool deferredLoading = false, bool includeSteps = true, string cultureName = "en-US", bool unnamedFirstStep = false, bool displayStepTitles = true)
    {
        var services = new ServiceCollection(); services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance); services.AddSingleton<IJSRuntime, TestJsRuntime>(); services.AddBluentUI();
        await using var provider = services.BuildServiceProvider(); await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?> { [nameof(Wizard.CurrentStep)] = currentStep, [nameof(Wizard.NavigateOnStepClick)] = navigateOnStepClick, [nameof(Wizard.DisplayStepTitles)] = displayStepTitles, [nameof(Wizard.ChildContent)] = includeSteps ? Steps(deferredLoading, unnamedFirstStep) : null };
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var originalCulture = CultureInfo.CurrentCulture;
            var originalUiCulture = CultureInfo.CurrentUICulture;
            try
            {
                CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo(cultureName);
                CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo(cultureName);
                var component = await renderer.RenderComponentAsync<Wizard>(ParameterView.FromDictionary(parameters));
                await component.QuiescenceTask;
                markup = component.ToHtmlString();
            }
            finally
            {
                CultureInfo.CurrentCulture = originalCulture;
                CultureInfo.CurrentUICulture = originalUiCulture;
            }
        });
        return markup;
    }
    private static RenderFragment Steps(bool deferred, bool unnamedFirstStep = false) => builder => { for (var i = 0; i < 3; i++) { var index = i; builder.OpenComponent<WizardStep>(index); builder.AddAttribute(1, nameof(WizardStep.Title), unnamedFirstStep && index == 0 ? null : $"Step {index + 1}"); builder.AddAttribute(2, nameof(WizardStep.DeferredLoading), deferred); builder.AddAttribute(3, nameof(WizardStep.ChildContent), (RenderFragment)(content => content.AddContent(0, $"Deferred payload {index + 1}"))); builder.CloseComponent(); } };


    private static void InitializeUnrenderedWizard(Wizard wizard)
    {
        typeof(Wizard).GetField("_disposed", BindingFlags.Instance | BindingFlags.NonPublic)!.SetValue(wizard, true);
    }

    private void SetParameter(Wizard wizard, string name, object value)
        => typeof(Wizard).GetProperty(name, BindingFlags.Instance | BindingFlags.Public)!.SetValue(wizard, value);

    private static Task InvokePrivateTask(Wizard wizard, string name)
        => (Task)typeof(Wizard).GetMethod(name, BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(wizard, null)!;

    private static async Task<int> AddStepAsync(Wizard wizard, WizardStep step, int? index)
        => await (Task<int>)typeof(Wizard).GetMethod("Add", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(wizard, new object?[] { step, index })!;

    private static async Task RemoveStepAsync(Wizard wizard, WizardStep step)
        => await (Task)typeof(Wizard).GetMethod("Remove", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(wizard, new object[] { step })!;

    private static int GetStepIndex(Wizard wizard, WizardStep step)
        => (int)typeof(Wizard).GetMethod("GetStepIndex", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(wizard, new object[] { step })!;

    private static bool IsCurrentStep(Wizard wizard, WizardStep step)
        => (bool)typeof(Wizard).GetMethod("IsCurrent", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(wizard, new object[] { step })!;
    private sealed class TestJsRuntime : IJSRuntime { public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromException<TValue>(new NotSupportedException("JS interop unavailable in static tests.")); public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromException<TValue>(new NotSupportedException("JS interop unavailable in static tests.")); }
}
