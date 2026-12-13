using Bluent.UI.Components.SplitPanelComponent.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services.Abstractions;
using Microsoft.JSInterop;

namespace Bluent.UI.Components.SplitPanelComponent.Internal;

public class PanelResizer : BluentUiComponentBase, IPointerUpEventHandler, IPointerMoveEventHandler
{
    private long? _capturedPointerId;
    [Parameter] public SplitArea SplitArea { get; set; }
    [Parameter] public bool Floating { get; set; }
    [Parameter] public int? Size { get; set; }
    [CascadingParameter] public SplitPanelContainer Container { get; set; } = default!;
    [Inject] private IStringLocalizer<SplitPanelResources> Localizer { get; set; } = default!;
    [Inject] private IDomHelper DomHelper { get; set; } = default!;
    private ElementReference _separatorElement;
    private bool _pointerHandlersRegistered;
    private bool _keyboardHandlerRegistered;

    private string AreaClass => $"{SplitArea}-resizer".ToLowerInvariant();


    private string? PositionStyle
    {
        get
        {
            if (!Floating || Size is null)
                return null;

            var property = SplitArea switch
            {
                SplitArea.Header or SplitArea.Top => "top",
                SplitArea.Footer or SplitArea.Bottom => "bottom",
                SplitArea.Start or SplitArea.StartSide => "inset-inline-start",
                SplitArea.End or SplitArea.EndSide => "inset-inline-end",
                _ => throw new ArgumentOutOfRangeException(nameof(SplitArea))
            };

            return $"{property}:{Size}px";
        }
    }

    protected override void OnInitialized()
    {
        if (Container == null!)
            throw new InvalidOperationException($"{nameof(PanelResizer)} must be nested inside a {nameof(SplitPanelContainer)}.");

        base.OnInitialized();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && RendererInfo.IsInteractive)
        {
            await DomHelper.RegisterPointerUpHandler(this);
            _pointerHandlersRegistered = true;
            await DomHelper.RegisterPointerMoveHandler(this);
            await DomHelper.RegisterSplitPanelSeparatorKeyboardHandlerAsync(_separatorElement);
            _keyboardHandlerRegistered = true;

            var rect = await DomHelper.GetBoundingClientRectAsync($"#{Container.Id}>#{Container.GetAreaId(SplitArea)}");
            if (rect is not null)
            {
                Container.SetMeasuredSize(SplitArea, rect);
                StateHasChanged();
            }
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public override async ValueTask DisposeAsync()
    {
        if (RendererInfo.IsInteractive)
        {
            if (_pointerHandlersRegistered)
            {
                try
                {
                    await DomHelper.UnregisterPointerUpHandler(this);
                }
                catch (JSDisconnectedException)
                {
                    // The interactive server circuit may already be disconnected.
                }

                try
                {
                    await DomHelper.UnregisterPointerMoveHandler(this);
                }
                catch (JSDisconnectedException)
                {
                    // The interactive server circuit may already be disconnected.
                }

                _pointerHandlersRegistered = false;
            }

            if (_keyboardHandlerRegistered)
            {
                try
                {
                    await DomHelper.UnregisterSplitPanelSeparatorKeyboardHandlerAsync(_separatorElement);
                }
                catch (JSDisconnectedException)
                {
                    // The interactive server circuit may already be disconnected.
                }

                _keyboardHandlerRegistered = false;
            }
        }

        await base.DisposeAsync();
    }
    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        var currentSize = Container.GetCurrentSize(SplitArea);
        var minimum = Container.GetAreaMin(SplitArea) ?? 0;
        var maximum = Container.GetAreaMax(SplitArea);

        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "class", $"panel-resizer {AreaClass}");
        builder.AddAttribute(2, "style", PositionStyle);
        builder.AddAttribute(3, "role", "separator");
        builder.AddAttribute(4, "tabindex", currentSize.HasValue ? 0 : -1);
        builder.AddAttribute(5, "aria-orientation", Container.GetSeparatorOrientation(SplitArea));
        builder.AddAttribute(6, "aria-label", Localizer[$"Resize{SplitArea}"].Value);
        builder.AddAttribute(7, "aria-controls", Container.GetAreaId(SplitArea));
        builder.AddAttribute(8, "aria-valuemin", minimum);

        if (maximum.HasValue)
            builder.AddAttribute(9, "aria-valuemax", maximum.Value);

        if (currentSize.HasValue)
        {
            builder.AddAttribute(10, "aria-valuenow", currentSize.Value);
            builder.AddAttribute(11, "aria-valuetext", Localizer["SizePixels", currentSize.Value].Value);
        }

        builder.AddAttribute(12, "onpointerdown",
            EventCallback.Factory.Create<PointerEventArgs>(this, OnPointerDown));
        builder.AddAttribute(13, "onkeydown",
            EventCallback.Factory.Create<KeyboardEventArgs>(this, OnKeyDown));
        builder.AddElementReferenceCapture(14, element => _separatorElement = element);

        builder.OpenElement(15, "span");
        builder.AddAttribute(16, "class", "panel-resizer-handle");
        builder.AddAttribute(17, "aria-hidden", "true");
        builder.CloseElement();
        builder.CloseElement();

        base.BuildRenderTree(builder);
    }

    private async Task OnPointerDown(PointerEventArgs args)
    {
        _capturedPointerId = args.PointerId;
        await Container.StartResize(SplitArea, args);
    }

    [JSInvokable]
    public Task OnPointerUp(PointerEventArgs args)
    {
        if (_capturedPointerId == args.PointerId)
            _capturedPointerId = null;
        return Task.CompletedTask;
    }

    [JSInvokable]
    public Task OnPointerMove(PointerEventArgs args)
    {
        if (_capturedPointerId == args.PointerId && Floating)
            StateHasChanged();
        return Task.CompletedTask;
    }

    private async Task OnKeyDown(KeyboardEventArgs args) =>
        await Container.HandleKeyboardResizeAsync(SplitArea, args);
}
