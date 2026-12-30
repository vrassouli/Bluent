using Bluent.UI.Components.WizardComponent.Resources;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class Wizard : IAsyncDisposable
{
    private readonly List<WizardStep> _steps = new();
    private string? _transitionDirection;
    private WizardStep? _pendingFocusStep;
    private int _currentStep;
    private int _lastCurrentStepParameter;
    private bool _hasCurrentStepParameter;
    private bool _disposed;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public bool DisplayStepTitles { get; set; } = true;
    [Parameter] public string? StepTitleClass { get; set; }
    [Parameter] public bool DisplayNavigationButtons { get; set; } = true;
    [Parameter] public bool NavigateOnStepClick { get; set; }
    [Parameter] public string LabelNext { get; set; } = "Next";
    [Parameter] public string LabelPrevious { get; set; } = "Previous";
    [Parameter] public string LabelCancel { get; set; } = "Cancel";
    [Parameter] public string LabelDone { get; set; } = "Done";
    [Parameter] public bool SubmitWhenDone { get; set; }
    [Parameter] public bool CanCancel { get; set; }
    [Parameter] public bool AllowNext { get; set; } = true;
    [Parameter] public bool AllowPrevious { get; set; } = true;
    [Parameter] public int CurrentStep { get; set; }
    [Parameter] public EventCallback<int> CurrentStepChanged { get; set; }
    [Parameter] public EventCallback OnNext { get; set; }
    [Parameter] public EventCallback OnDone { get; set; }
    [Parameter] public EventCallback OnPrevious { get; set; }
    [Parameter] public EventCallback OnCancel { get; set; }

    [Inject] internal IStringLocalizer<WizardResources> Localizer { get; set; } = default!;

    private int CurrentIndex => _steps.Count == 0 ? 0 : Math.Clamp(_currentStep, 0, _steps.Count - 1);
    private bool IsLastStep => _steps.Count > 0 && CurrentIndex == _steps.Count - 1;
    private bool IsFirstStep => _steps.Count == 0 || CurrentIndex == 0;
    private bool CanGoNext => AllowNext && _steps.Count > 0;
    private bool CanGoPrev => AllowPrevious && !IsFirstStep;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-wizard";
        if (Orientation != Orientation.Horizontal)
            yield return Orientation.ToString().Kebaberize();
    }

    protected override void OnParametersSet()
    {
        // CurrentStep is parent-owned when the change callback is supplied.
        // Without a callback, retain the internal navigation value across unrelated parent renders,
        // while still accepting an intentional external parameter change.
        var currentStepParameterChanged = !_hasCurrentStepParameter || CurrentStep != _lastCurrentStepParameter;
        if (CurrentStepChanged.HasDelegate || currentStepParameterChanged)
        {
            _currentStep = NormalizeStep(CurrentStep, _steps.Count);
            if (_pendingFocusStep is not null && currentStepParameterChanged)
            {
                var pendingIndex = _steps.IndexOf(_pendingFocusStep);
                if (pendingIndex >= 0 && pendingIndex != CurrentIndex)
                    _pendingFocusStep = null;
            }
        }

        _lastCurrentStepParameter = CurrentStep;
        _hasCurrentStepParameter = true;
        base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        var step = _pendingFocusStep;
        if (step is not null && IsCurrent(step))
        {
            // A controlled parent can schedule its bound CurrentStep render after this
            // component's first post-event render. Keep the request until that value lands.
            _pendingFocusStep = null;
            try
            {
                await step.FocusAsync();
            }
            catch (JSDisconnectedException)
            {
                // Interactive Server circuits may disconnect between render and focus restoration.
            }
        }
        else if (step is not null && !_steps.Contains(step))
        {
            _pendingFocusStep = null;
        }
        await base.OnAfterRenderAsync(firstRender);
    }

    internal async Task<int> Add(WizardStep step, int? requestedIndex)
    {
        var previousCount = _steps.Count;
        var previousCurrent = CurrentIndex;
        var index = requestedIndex is null || requestedIndex < 0 || requestedIndex > _steps.Count
            ? _steps.Count
            : requestedIndex.Value;

        _steps.Insert(index, step);
        for (var nextIndex = index + 1; nextIndex < _steps.Count; nextIndex++)
            await _steps[nextIndex].UpdateIndex(nextIndex);

        if (previousCount > 0 && index <= previousCurrent)
            await UpdateCurrentStepAsync(previousCurrent + 1, focus: false);

        if (!_disposed)
            StateHasChanged();
        return index;
    }

    internal async Task Remove(WizardStep step)
    {
        var index = _steps.IndexOf(step);
        if (index < 0)
            return;

        var previousCurrent = CurrentIndex;
        var removedCurrent = index == previousCurrent;
        _steps.RemoveAt(index);
        for (var nextIndex = index; nextIndex < _steps.Count; nextIndex++)
            await _steps[nextIndex].UpdateIndex(nextIndex);

        var target = _steps.Count == 0
            ? 0
            : index < previousCurrent
                ? previousCurrent - 1
                : Math.Min(previousCurrent, _steps.Count - 1);

        if (target != previousCurrent)
        {
            if (CurrentStepChanged.HasDelegate)
                await CurrentStepChanged.InvokeAsync(target);
            else
                _currentStep = target;
        }

        if (removedCurrent && _steps.Count > 0)
            _pendingFocusStep = _steps[target];
        if (!_disposed)
            StateHasChanged();
    }

    internal void Update()
    {
        if (!_disposed)
            _ = InvokeAsync(StateHasChanged);
    }

    internal bool IsCurrent(WizardStep step)
    {
        var index = _steps.IndexOf(step);
        return index >= 0 && index == CurrentIndex;
    }

    internal int GetStepIndex(WizardStep step) => _steps.IndexOf(step);
    internal string GetStepHeaderId(int index) => $"{Id}-step-{index}";

    internal string GetStepTitle(WizardStep step, int index)
        => string.IsNullOrWhiteSpace(step.Title)
            ? string.Format(Localizer["Step"].Value, index + 1)
            : step.Title!;

    private bool IsCurrentIndex(int index) => index == CurrentIndex;

    private async Task NextHandler()
    {
        if (!CanGoNext)
            return;
        var isLast = IsLastStep;
        if (!isLast)
            await OnNext.InvokeAsync();
        else if (!SubmitWhenDone)
            await OnDone.InvokeAsync();
        if (!isLast)
            await UpdateCurrentStepAsync(CurrentIndex + 1, focus: true);
    }

    private async Task PreviousHandler()
    {
        if (!CanGoPrev)
            return;
        await OnPrevious.InvokeAsync();
        await UpdateCurrentStepAsync(CurrentIndex - 1, focus: true);
    }

    private Task StepClickHandler(int index)
        => NavigateOnStepClick ? UpdateCurrentStepAsync(index, focus: true) : Task.CompletedTask;

    private Task CancelHandler() => OnCancel.InvokeAsync();

    private async Task UpdateCurrentStepAsync(int index, bool focus)
    {
        if (_steps.Count == 0)
            return;
        var target = Math.Clamp(index, 0, _steps.Count - 1);
        var current = CurrentIndex;
        if (target == current)
            return;

        _transitionDirection = target > current ? "forward" : "backward";
        if (focus)
            _pendingFocusStep = _steps[target];
        try
        {
            if (CurrentStepChanged.HasDelegate)
                await CurrentStepChanged.InvokeAsync(target);
            else
                _currentStep = target;
        }
        catch
        {
            _pendingFocusStep = null;
            throw;
        }

        // A controlled parent updates CurrentStep after this callback returns.
        // Do not discard its focus request against the stale parameter value.
        if (!CurrentStepChanged.HasDelegate && CurrentIndex != target)
            _pendingFocusStep = null;
        if (!_disposed)
            StateHasChanged();
    }

    private static int NormalizeStep(int value, int count)
        => count == 0 ? Math.Max(0, value) : Math.Clamp(value, 0, count - 1);

    // Re-map the inherited disposal contract explicitly so lifecycle cleanup
    // does not add a new public declared CLR method to Wizard.
    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        _disposed = true;
        _pendingFocusStep = null;
        await base.DisposeAsync();
    }
}
