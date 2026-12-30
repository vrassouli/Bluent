using Bluent.UI.Interops;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class NavList : IAsyncDisposable
{
    private readonly HashSet<NavItem> _items = [];
    private NavListKeyboardInterop? _keyboardInterop;
    private DotNetObjectReference<object>? _dotNetReference;
    private bool _escapeHandlerAttached;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public bool Compact { get; set; }
    [Parameter] public string CollapsedWidth { get; set; } = "44px";

    internal void Register(NavItem item) => _items.Add(item);

    internal void Unregister(NavItem item) => _items.Remove(item);

    internal async Task<bool> IsFocusWithinAsync(string elementId)
    {
        if (_keyboardInterop is null)
            return false;

        try
        {
            return await _keyboardInterop.IsFocusWithinAsync(elementId);
        }
        catch (InvalidOperationException)
        {
            // JS interop is not available during static rendering or prerendering.
            return false;
        }
        catch (JSDisconnectedException)
        {
            // The InteractiveServer circuit may disconnect while the component is updating.
            return false;
        }
    }

    protected override void OnInitialized()
    {
        _keyboardInterop = new NavListKeyboardInterop(JsRuntime);
        base.OnInitialized();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!_escapeHandlerAttached && _keyboardInterop is not null)
        {
            try
            {
                _dotNetReference ??= DotNetObjectReference.Create<object>(new EscapeCallback(this));
                _escapeHandlerAttached = await _keyboardInterop.AttachEscapeHandlerAsync(Id, _dotNetReference);
            }
            catch (InvalidOperationException)
            {
                // JS interop is not available during static rendering or prerendering.
            }
            catch (JSDisconnectedException)
            {
                // The InteractiveServer circuit may disconnect during initialization.
            }
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    private async Task CollapseItemFromEscapeAsync(string itemId)
    {
        var item = _items.FirstOrDefault(candidate => string.Equals(candidate.Id, itemId, StringComparison.Ordinal));
        if (item is not null)
            await item.CollapseFromEscapeAsync();
    }

    private sealed class EscapeCallback(NavList owner)
    {
        [JSInvokable]
        public Task HandleEscapeAsync(string itemId) => owner.CollapseItemFromEscapeAsync(itemId);
    }

    private IEnumerable<KeyValuePair<string, object>> GetNavigationAttributes()
    {
        if (AdditionalAttributes is null)
            return [];

        // The root is always a navigation landmark. Keep caller naming and data attributes,
        // but do not allow an unmatched role to turn it into a menu or another widget.
        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase));
    }

    private async Task HandleFocusOutAsync(FocusEventArgs _)
    {
        // focusout bubbles. Wait until the browser has applied the new active element before
        // deciding whether focus actually left this navigation landmark.
        await Task.Yield();
        if (await IsFocusWithinAsync(Id))
            return;

        foreach (var item in _items.ToArray())
            await item.CollapseFromNavigationAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;

        yield return "bui-nav-list";

        if (Compact)
            yield return "compact";
    }

    protected override IEnumerable<(string key, string value)> GetStyles()
    {
        foreach (var style in base.GetStyles())
            yield return style;

        yield return ("--nav-list-collapsed-width", CollapsedWidth);
    }

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        _items.Clear();

        if (_keyboardInterop is not null)
        {
            if (_escapeHandlerAttached)
            {
                try
                {
                    await _keyboardInterop.DetachEscapeHandlerAsync(Id);
                }
                catch (JSDisconnectedException)
                {
                    // The InteractiveServer circuit may disconnect during teardown.
                }
            }

            await _keyboardInterop.DisposeAsync();
            _keyboardInterop = null;
        }

        _dotNetReference?.Dispose();
        _dotNetReference = null;
        _escapeHandlerAttached = false;

        await base.DisposeAsync();
    }
}
