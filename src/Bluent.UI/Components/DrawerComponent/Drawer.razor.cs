using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class Drawer
{
    private bool _hiding;
    private object? _result;
    private bool _hidden;
    private bool _closeNotified;
    private ElementReference _root;
    private IJSObjectReference? _keyboardModule;
    private DotNetObjectReference<Drawer>? _keyboardReference;

    [Inject] private IServiceProvider Services { get; set; } = default!;

    [Parameter] public RenderFragment? ChildContent { get; set; } = default!;
    [Parameter] public DrawerPosition Position { get; set; } = DrawerPosition.End;
    [Parameter] public DrawerSize Size { get; set; } = DrawerSize.Small;
    [Parameter] public EventCallback<dynamic?> OnClose { get; set; }
    [Parameter] public Breakpoints? Breakpoint { get; set; }

    /// <summary>Whether this Drawer is presented as an overlay that blocks the page visually.</summary>
    [Parameter] public bool IsModal { get; set; }

    /// <summary>Opt in to modal Tab/Shift+Tab containment, Escape dismissal and background inertness.</summary>
    [Parameter] public bool EnableModalKeyboard { get; set; }

    /// <summary>An explicit accessible name for this Drawer surface.</summary>
    [Parameter] public string? AccessibleName { get; set; }
    [Parameter] public string? CloseButtonLabel { get; set; }

    /// <summary>Visible explanatory text associated with the Drawer surface.</summary>
    [Parameter] public string? AccessibleDescription { get; set; }

    /// <summary>An explicit focus target inside the Drawer. Requires a named modal Drawer.</summary>
    [Parameter] public string? InitialFocusTargetId { get; set; }
    internal string AccessibleDescriptionId => $"{Id}_description";
    internal bool HasAccessibleDescription => !string.IsNullOrWhiteSpace(AccessibleDescription);
    private bool CanUseModalKeyboard => IsModal && Breakpoint is null && EnableModalKeyboard &&
                                        !string.IsNullOrWhiteSpace(AccessibleName);
    private bool NeedsKeyboardModule => Breakpoint is not null || CanUseModalKeyboard ||
                                        !string.IsNullOrWhiteSpace(AccessibleName) ||
                                        !string.IsNullOrWhiteSpace(InitialFocusTargetId);

    protected override void OnInitialized()
    {
        if (Breakpoint is not null)
            _hidden = true;

        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (AccessibleName is not null && string.IsNullOrWhiteSpace(AccessibleName))
            throw new ArgumentException("AccessibleName must be nonempty when supplied.", nameof(AccessibleName));

        if (AccessibleDescription is not null)
        {
            if (string.IsNullOrWhiteSpace(AccessibleDescription))
                throw new ArgumentException("AccessibleDescription must be nonempty when supplied.", nameof(AccessibleDescription));

            if (string.IsNullOrWhiteSpace(AccessibleName))
                throw new ArgumentException("AccessibleDescription requires an explicit AccessibleName.", nameof(AccessibleDescription));
        }

        if (EnableModalKeyboard &&
            (!IsModal || Breakpoint is not null || string.IsNullOrWhiteSpace(AccessibleName)))
        {
            throw new InvalidOperationException(
                "Modal keyboard navigation requires a named modal Drawer without a responsive Breakpoint.");
        }

        if (!string.IsNullOrWhiteSpace(InitialFocusTargetId) &&
            (!IsModal || Breakpoint is not null || string.IsNullOrWhiteSpace(AccessibleName)))
        {
            throw new InvalidOperationException(
                "Initial focus requires a named modal Drawer without a responsive Breakpoint.");
        }

        if (InitialFocusTargetId is not null && string.IsNullOrWhiteSpace(InitialFocusTargetId))
            throw new ArgumentException("InitialFocusTargetId must be nonempty when supplied.", nameof(InitialFocusTargetId));
base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (_hiding && _keyboardModule is not null &&
            await _keyboardModule.InvokeAsync<bool>("hasZeroDialogAnimation", _root))
        {
            // Responsive inline Drawers and reduced-motion surfaces may not raise animationend.
            await NotifyClosedOnceAsync();
        }

        if (!firstRender || !NeedsKeyboardModule)
            return;

        if (!string.IsNullOrWhiteSpace(AccessibleName))
            await _root.FocusAsync();

        var jsRuntime = Services.GetService(typeof(IJSRuntime)) as IJSRuntime
            ?? throw new InvalidOperationException("Drawer focus and keyboard behavior requires IJSRuntime.");

        _keyboardModule = await jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/v3/issue-418-dialog-focus.preview.js");

        if (CanUseModalKeyboard)
        {
            _keyboardReference = DotNetObjectReference.Create(this);
            await _keyboardModule.InvokeVoidAsync("registerModal", _root, _keyboardReference);
        }

        if (!string.IsNullOrWhiteSpace(InitialFocusTargetId))
            await _keyboardModule.InvokeVoidAsync("focusInitial", _root, InitialFocusTargetId);
    }

    [JSInvokable]
    public void DismissOnEscape()
    {
        if (CanUseModalKeyboard && !_hiding)
            Close();
    }

    public override async ValueTask DisposeAsync()
    {
        try
        {
            if (_keyboardModule is not null && CanUseModalKeyboard)
                await _keyboardModule.InvokeVoidAsync("unregisterModal", Id);
        }
        catch (JSDisconnectedException) { }
        catch (TaskCanceledException) { }
        finally
        {
            _keyboardReference?.Dispose();

            if (_keyboardModule is not null)
            {
                try { await _keyboardModule.DisposeAsync(); }
                catch (JSDisconnectedException) { }
                catch (TaskCanceledException) { }
            }

            await base.DisposeAsync();
        }
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-drawer";
        yield return Position.ToString().Kebaberize();

        if (Size != DrawerSize.Small)
            yield return Size.ToString().Kebaberize();

        if (Breakpoint is not null)
            yield return $"drawer-{Breakpoint.ToString()?.ToLower()}";

        if (_hiding)
            yield return "hiding";

        if (_hidden)
            yield return "hide";
    }

    public void Close(dynamic? result = null)
    {
        if (_hidden || _hiding)
            return;

        _hiding = true;
        _result = result;
        _closeNotified = false;
        StateHasChanged();
    }

    public void Open()
    {
        _hiding = false;
        _hidden = false;
        _closeNotified = false;
        StateHasChanged();
    }

    private async Task NotifyClosedOnceAsync()
    {
        if (!_hiding || _closeNotified)
            return;

        _closeNotified = true;
        _hidden = true;
        _hiding = false;

        await OnClose.InvokeAsync(_result);
        StateHasChanged();
    }

    private Task AnimationEndedHandler()
    {
        return NotifyClosedOnceAsync();
    }
}
