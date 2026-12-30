using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;
using System.Diagnostics.CodeAnalysis;
using System.Text.RegularExpressions;

namespace Bluent.UI.Components;

public partial class MaskedField : IAsyncDisposable
{
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    private MaskedFieldMask? _compiledMask;
    private string? _mask;
    private string? _displayValue;
    private string? _lastValidInput;
    private MaskedFieldFormatResult? _lastFormatResult;
    private string? _modelValue;
    private bool _hasInitializedValue;
    private bool _disposed;
    private Task<IJSObjectReference>? _moduleTask;
    private IJSObjectReference? _module;
    private PendingTextSelection? _pendingSelection;

    [Parameter, EditorRequired]
    public string Mask { get; set; } = default!;

    [Parameter]
    public bool AsciiDigits { get; set; }

    [Parameter]
    public bool ArabicToPersianConversion { get; set; }

    private string InputEventName => BindValueEvent;

    protected override void OnParametersSet()
    {
        if (InputEventName is not ("oninput" or "onchange"))
            throw new InvalidOperationException($"{nameof(BindValueEvent)} supports only 'oninput' and 'onchange'.");

        var maskChanged = !string.Equals(_mask, Mask, StringComparison.Ordinal);
        if (maskChanged)
        {
            _compiledMask = MaskedFieldMask.Parse(Mask);
            _mask = Mask;
            _lastFormatResult = null;
            _lastValidInput = null;
            _pendingSelection = null;
        }

        string? valueToCommit = null;
        var shouldCommitFormattedValue = false;

        if (!_hasInitializedValue || maskChanged || !string.Equals(_modelValue, Value, StringComparison.Ordinal))
        {
            _hasInitializedValue = true;
            _modelValue = Value;

            var normalized = TextFieldValuePipeline.Normalize(
                Value,
                digitOnly: false,
                AsciiDigits,
                ArabicToPersianConversion);

            var result = MaskedFieldValuePipeline.Format(normalized, _compiledMask!);
            if (result.IsValid)
            {
                _lastFormatResult = result;
                _lastValidInput = result.Value;
                _displayValue = result.Value;
                valueToCommit = result.Value;
                shouldCommitFormattedValue = true;
            }
            else
            {
                _displayValue = Value;
                _lastValidInput = Value;
            }
        }

        base.OnParametersSet();

        if (shouldCommitFormattedValue &&
            !string.Equals(CurrentValueAsString, valueToCommit, StringComparison.Ordinal))
        {
            CurrentValueAsString = valueToCommit;
        }
    }

    protected override bool TryParseValueFromString(
        string? value,
        out string? result,
        [NotNullWhen(false)] out string? validationErrorMessage)
    {
        result = value;
        validationErrorMessage = null;
        return true;
    }

    private async Task OnUserInputChangedAsync(ChangeEventArgs args)
    {
        var rawValue = args.Value?.ToString();
        var nativeSelection = await GetNativeSelectionAsync(includeEditMetadata: InputEventName == "oninput");

        if (rawValue is null)
        {
            _displayValue = null;
            _lastValidInput = null;
            _lastFormatResult = null;
            _modelValue = null;
            CurrentValueAsString = null;
            _pendingSelection = new PendingTextSelection(0, 0, "none");
            return;
        }

        var selectionStart = nativeSelection?.Start;
        var selectionEnd = nativeSelection?.End;

        rawValue = ReconcileRepeatedLiteral(
            rawValue,
            nativeSelection,
            ref selectionStart,
            ref selectionEnd);

        rawValue = ReconcileLiteralDeletion(
            rawValue,
            nativeSelection,
            ref selectionStart,
            ref selectionEnd);

        var normalized = TextFieldValuePipeline.NormalizeWithSelection(
            rawValue,
            selectionStart,
            selectionEnd,
            digitOnly: false,
            AsciiDigits,
            ArabicToPersianConversion);

        var result = MaskedFieldValuePipeline.Format(normalized.Value, _compiledMask!);
        if (!result.IsValid)
        {
            _displayValue = _lastValidInput;
            var fallbackPosition = Math.Min(
                normalized.SelectionStart ?? _displayValue?.Length ?? 0,
                _displayValue?.Length ?? 0);
            _pendingSelection = new PendingTextSelection(
                fallbackPosition,
                fallbackPosition,
                nativeSelection?.Direction ?? "none");
            return;
        }

        _lastFormatResult = result;
        _displayValue = result.Value;
        _lastValidInput = result.Value;
        _modelValue = result.Value;

        if (!string.Equals(CurrentValueAsString, result.Value, StringComparison.Ordinal))
            CurrentValueAsString = result.Value;

        if (normalized.SelectionStart is int start && normalized.SelectionEnd is int end)
        {
            _pendingSelection = new PendingTextSelection(
                result.MapSelection(start),
                result.MapSelection(end),
                nativeSelection?.Direction ?? "none");
        }
    }

    private string ReconcileRepeatedLiteral(
        string rawValue,
        NativeTextSelection? selection,
        ref int? selectionStart,
        ref int? selectionEnd)
    {
        if (selection is null ||
            !string.Equals(selection.InputType, "insertText", StringComparison.Ordinal) ||
            string.IsNullOrEmpty(selection.Data) ||
            selection.Data.Length != 1 ||
            selection.PreviousStart is not int previousStart ||
            selection.PreviousEnd != previousStart ||
            _lastValidInput is null ||
            _lastFormatResult is null ||
            previousStart < 0 ||
            previousStart > _lastValidInput.Length ||
            rawValue.Length != _lastValidInput.Length + 1 ||
            previousStart >= rawValue.Length ||
            rawValue[previousStart] != selection.Data[0])
        {
            return rawValue;
        }

        // The user may type a literal immediately after the existing format
        // character or just before it. Consume the typed copy in either case.
        var literalBeforeCaret = previousStart > 0 &&
                                 _lastFormatResult.LiteralPositions.Contains(previousStart - 1) &&
                                 _lastValidInput[previousStart - 1] == selection.Data[0];

        var literalAtCaret = previousStart < _lastValidInput.Length &&
                             _lastFormatResult.LiteralPositions.Contains(previousStart) &&
                             _lastValidInput[previousStart] == selection.Data[0];

        if ((!literalBeforeCaret && !literalAtCaret) ||
            !string.Equals(rawValue.Remove(previousStart, 1), _lastValidInput, StringComparison.Ordinal))
        {
            return rawValue;
        }

        // Removing a duplicate typed after the literal shifts the native
        // selection back one code unit. Before the literal, its native offset
        // is already after the original literal and must remain unchanged.
        if (literalBeforeCaret)
        {
            selectionStart = selectionStart is int start ? Math.Max(0, start - 1) : null;
            selectionEnd = selectionEnd is int end ? Math.Max(0, end - 1) : null;
        }

        return rawValue.Remove(previousStart, 1);
    }

    private string ReconcileLiteralDeletion(
        string rawValue,
        NativeTextSelection? selection,
        ref int? selectionStart,
        ref int? selectionEnd)
    {
        if (selection is null ||
            _lastValidInput is null ||
            _lastFormatResult is null ||
            selection.PreviousStart is not int previousStart ||
            selection.PreviousEnd != previousStart)
        {
            return rawValue;
        }

        var inputType = selection.InputType;
        var deletedPosition = inputType switch
        {
            "deleteContentBackward" when previousStart > 0 => previousStart - 1,
            "deleteContentForward" when previousStart < _lastValidInput.Length => previousStart,
            _ => -1
        };

        if (deletedPosition < 0 ||
            !_lastFormatResult.LiteralPositions.Contains(deletedPosition) ||
            rawValue.Length != _lastValidInput.Length - 1 ||
            !string.Equals(
                rawValue,
                _lastValidInput.Remove(deletedPosition, 1),
                StringComparison.Ordinal))
        {
            return rawValue;
        }

        var editablePosition = inputType == "deleteContentBackward"
            ? FindPreviousEditablePosition(deletedPosition - 1)
            : FindNextEditablePosition(deletedPosition);

        if (editablePosition is null)
            return rawValue;

        // Forward deletion removes the literal first, shifting every later
        // formatted offset left by one position in the native raw value.
        var rawEditablePosition = inputType == "deleteContentForward"
            ? editablePosition.Value - 1
            : editablePosition.Value;

        if (rawEditablePosition < 0 || rawEditablePosition >= rawValue.Length)
            return rawValue;

        rawValue = rawValue.Remove(rawEditablePosition, 1);
        var caret = rawEditablePosition;
        selectionStart = caret;
        selectionEnd = caret;
        return rawValue;
    }

    private int? FindPreviousEditablePosition(int position)
    {
        for (var index = position; index >= 0; index--)
        {
            if (!_lastFormatResult!.LiteralPositions.Contains(index))
                return index;
        }

        return null;
    }

    private int? FindNextEditablePosition(int position)
    {
        for (var index = position; index < _lastValidInput!.Length; index++)
        {
            if (!_lastFormatResult!.LiteralPositions.Contains(index))
                return index;
        }

        return null;
    }

    private Dictionary<string, object>? GetMaskedFieldInputAttributes()
    {
        var attributes = GetInputAdditionalAttributes();
        var hasValidationErrors = EditContext?.GetValidationMessages(FieldIdentifier).Any() == true;
        var isInvalid = FieldInvalidFromCascade || hasValidationErrors || HasNativeInvalidAttribute();

        if (!isInvalid)
            return attributes;

        attributes ??= new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
        foreach (var key in attributes.Keys
                     .Where(key => string.Equals(key, "aria-invalid", StringComparison.OrdinalIgnoreCase))
                     .ToArray())
        {
            attributes.Remove(key);
        }

        attributes["aria-invalid"] = "true";
        return attributes;
    }

    [CascadingParameter(Name = "BluentFieldInvalid")]
    private bool? FieldInvalid { get; set; }

    private bool FieldInvalidFromCascade => FieldInvalid is true;

    private bool HasNativeInvalidAttribute()
    {
        if (AdditionalAttributes is null)
            return false;

        foreach (var attribute in AdditionalAttributes)
        {
            if (!string.Equals(attribute.Key, "aria-invalid", StringComparison.OrdinalIgnoreCase))
                continue;

            return attribute.Value switch
            {
                bool value => value,
                string value when string.Equals(value, "false", StringComparison.OrdinalIgnoreCase) => false,
                null => false,
                _ => true
            };
        }

        return false;
    }

    private bool IsFieldInvalid =>
        FieldInvalidFromCascade ||
        EditContext?.GetValidationMessages(FieldIdentifier).Any() == true ||
        HasNativeInvalidAttribute();

    private string GetMaskedFieldComponentClass()
    {
        var classes = GetComponentClass()
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(value => !IsFieldInvalid ||
                            !string.Equals(value, "valid", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.Ordinal)
            .ToList();

        if (!classes.Contains("bui-text-field", StringComparer.Ordinal))
            classes.Add("bui-text-field");

        if (IsFieldInvalid && !classes.Contains("invalid", StringComparer.Ordinal))
            classes.Add("invalid");

        return string.Join(' ', classes);
    }

    private RenderFragment RenderInput() => builder =>
    {
        builder.OpenElement(0, "input");
        builder.AddMultipleAttributes(1, GetMaskedFieldInputAttributes());
        builder.AddAttribute(2, "id", GetInputId());
        builder.AddAttribute(3, "type", "text");
        builder.AddAttribute(4, "name", NameAttributeValue);
        builder.AddAttribute(5, "value", _displayValue);
        builder.AddAttribute(6, InputEventName, EventCallback.Factory.Create<ChangeEventArgs>(this, OnUserInputChangedAsync));
        builder.AddElementReferenceCapture(7, element => Element = element);
        builder.CloseElement();
    };

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && Element is not null)
        {
            var module = await GetModuleAsync();
            if (module is not null && !_disposed)
                await module.InvokeVoidAsync("trackTextSelection", Element.Value);
        }

        if (_pendingSelection is { } selection && Element is not null && !_disposed)
        {
            _pendingSelection = null;
            var module = await GetModuleAsync();
            if (module is not null && !_disposed)
            {
                await module.InvokeVoidAsync(
                    "setTextSelection",
                    Element.Value,
                    _displayValue,
                    selection.Start,
                    selection.End,
                    selection.Direction);
            }
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    private async Task<NativeTextSelection?> GetNativeSelectionAsync(bool includeEditMetadata)
    {
        if (_disposed || Element is null)
            return null;

        var module = await GetModuleAsync();
        if (module is null || _disposed)
            return null;

        return await module.InvokeAsync<NativeTextSelection?>("getTextSelection", Element.Value, includeEditMetadata);
    }

    private async Task<IJSObjectReference?> GetModuleAsync()
    {
        if (_disposed)
            return null;

        _moduleTask ??= JsRuntime.InvokeAsync<IJSObjectReference>(
            "import",
            "./_content/Bluent.UI/bluent.ui.js").AsTask();

        var module = await _moduleTask;
        if (_disposed)
        {
            if (module is not null)
                await module.DisposeAsync();
            return null;
        }

        return _module ??= module;
    }

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        _disposed = true;
        _pendingSelection = null;

        try
        {
            if (_module is not null)
            {
                if (Element is not null)
                    await _module.InvokeVoidAsync("stopTrackingTextSelection", Element.Value);

                await _module.DisposeAsync();
            }
            else if (_moduleTask is not null)
            {
                var module = await _moduleTask;
                if (module is not null)
                    await module.DisposeAsync();
            }
        }
        catch (JSDisconnectedException)
        {
            // InteractiveServer circuits can disconnect before component disposal.
        }
        finally
        {
            _module = null;
            _moduleTask = null;
        }
    }

    private sealed record NativeTextSelection(
        int Start,
        int End,
        string Direction,
        string? InputType,
        string? Data,
        int? PreviousStart,
        int? PreviousEnd);

    private sealed record PendingTextSelection(int Start, int End, string Direction);
}
