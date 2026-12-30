using Bluent.UI.Components.FileSelectComponent;
using Bluent.UI.Components.FileSelectComponent.Resources;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class FileSelect
{
    private InputFile? _filePicker;
    private ElementReference _contentElement;
    private ElementReference _fileListElement;
    private readonly List<SelectedFile> _files = new();
    private string? _validationMessage;
    private bool _restoreFocusAfterRemoval;

    [Parameter] public string? Text { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public string? Accept { get; set; }
    [Parameter] public bool ShowFileInfo { get; set; } = true;
    [Parameter] public bool AllowRemove { get; set; } = true;
    [Parameter] public bool Disabled { get; set; }
    [Parameter] public ButtonAppearance Appearance { get; set; } = ButtonAppearance.Default;
    [Parameter] public ButtonShape Shape { get; set; } = ButtonShape.Rounded;
    [Parameter] public EventCallback<IEnumerable<SelectedFile>> OnChange { get; set; }
    [Parameter] public EventCallback<SelectedFile> OnFileSelected { get; set; }
    [Parameter] public EventCallback<SelectedFile> OnFileRemoved { get; set; }
    [Parameter] public int MaxFiles { get; set; } = 1;

    [Inject] private IDomHelper DomHelper { get; set; } = default!;
    [Inject] private NavigationManager NavigationManager { get; set; } = default!;
    [Inject] private IStringLocalizer<FileSelectResources> Localizer { get; set; } = default!;

    private int EffectiveMaxFiles => Math.Max(0, MaxFiles);

    // A single-file picker remains available so a user can replace the current file.
    // In multiple mode, a full selection disables the trigger rather than hiding it.
    private bool IsPickerDisabled =>
        Disabled ||
        EffectiveMaxFiles == 0 ||
        (EffectiveMaxFiles > 1 && _files.Count >= EffectiveMaxFiles);

    private bool HasMultipleSelection =>
        !IsPickerDisabled &&
        EffectiveMaxFiles > 1 &&
        EffectiveMaxFiles - _files.Count > 1;

    private string PickerAccessibleName =>
        string.IsNullOrWhiteSpace(Text) ? Localizer["ChooseFiles"].Value : Text;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-file-select";
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_restoreFocusAfterRemoval)
        {
            _restoreFocusAfterRemoval = false;

            if (ShowFileInfo && _files.Count > 0)
                await _fileListElement.FocusAsync();
            else
                await _contentElement.FocusAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    /// <summary>
    /// Removes a selected item through the same ordered notification pipeline as the UI action.
    /// The public synchronous signature is retained for existing consumers.
    /// </summary>
    public void Remove(SelectedFile file)
    {
        _ = InvokeAsync(() => RemoveCoreAsync(file));
    }

    /// <summary>
    /// Clears every selected item through the same ordered notification pipeline as individual removal.
    /// The public synchronous signature is retained for existing consumers.
    /// </summary>
    public void Clear()
    {
        _ = InvokeAsync(ClearCoreAsync);
    }

    private async Task HandleOnClick()
    {
        if (IsPickerDisabled || _filePicker?.Element is null)
            return;

        await DomHelper.InvokeClickEvent(_filePicker.Element.Value);
    }

    private async Task HandleFileChangedAsync(InputFileChangeEventArgs args)
    {
        _validationMessage = null;

        var incomingCount = args.FileCount;
        if (incomingCount <= 0 || Disabled)
            return;

        var effectiveMaxFiles = EffectiveMaxFiles;
        if (!CanAcceptBatch(effectiveMaxFiles, _files.Count, incomingCount))
        {
            SetCapacityError(effectiveMaxFiles);
            return;
        }

        if (effectiveMaxFiles == 1)
        {
            await ReplaceSingleFileAsync(new SelectedFile(args.File));
            return;
        }

        // Check FileCount and aggregate capacity before calling GetMultipleFiles.
        // GetMultipleFiles throws when its maxAllowedFiles argument is smaller than FileCount.
        var selected = args.GetMultipleFiles(incomingCount)
            .Select(file => new SelectedFile(file))
            .ToArray();

        if (!CanAcceptBatch(effectiveMaxFiles, _files.Count, selected.Length))
        {
            SetCapacityError(effectiveMaxFiles);
            return;
        }

        _files.AddRange(selected);

        foreach (var file in selected)
            await OnFileSelected.InvokeAsync(file);

        await OnChange.InvokeAsync(CreateSnapshot());
    }

    private async Task ReplaceSingleFileAsync(SelectedFile selectedFile)
    {
        var previousFiles = _files.ToArray();

        _files.Clear();
        _files.Add(selectedFile);

        foreach (var previousFile in previousFiles)
            await OnFileRemoved.InvokeAsync(previousFile);

        await OnFileSelected.InvokeAsync(selectedFile);
        await OnChange.InvokeAsync(CreateSnapshot());
    }

    private async Task HandleFileRemoveAsync(SelectedFile file)
    {
        await RemoveCoreAsync(file);
    }

    private async Task RemoveCoreAsync(SelectedFile file)
    {
        if (!_files.Remove(file))
            return;

        _validationMessage = null;
        _restoreFocusAfterRemoval = true;

        await OnFileRemoved.InvokeAsync(file);
        await OnChange.InvokeAsync(CreateSnapshot());
        await InvokeAsync(StateHasChanged);
    }

    private async Task ClearCoreAsync()
    {
        if (_files.Count == 0)
            return;

        var previousFiles = _files.ToArray();
        _files.Clear();
        _validationMessage = null;
        _restoreFocusAfterRemoval = true;

        foreach (var file in previousFiles)
            await OnFileRemoved.InvokeAsync(file);

        await OnChange.InvokeAsync(CreateSnapshot());
        await InvokeAsync(StateHasChanged);
    }

    private void SetCapacityError(int maximum)
    {
        _validationMessage = Localizer["MaxFilesExceeded", maximum].Value;
    }

    private string GetRemoveAccessibleName(SelectedFile file) =>
        Localizer["RemoveFile", file.File.Name].Value;

    private IEnumerable<SelectedFile> CreateSnapshot() => _files.ToArray();

    internal static bool CanAcceptBatch(int maxFiles, int selectedCount, int incomingCount)
    {
        if (maxFiles <= 0 || selectedCount < 0 || incomingCount <= 0)
            return false;

        if (maxFiles == 1)
            return incomingCount == 1;

        return (long)selectedCount + incomingCount <= maxFiles;
    }

    internal static string ResolveIconAssetUrl(NavigationManager navigationManager, string assetPath)
    {
        ArgumentNullException.ThrowIfNull(navigationManager);
        ArgumentException.ThrowIfNullOrWhiteSpace(assetPath);

        var relativeAssetPath = assetPath.TrimStart('/');
        var appBaseUri = new Uri(navigationManager.BaseUri, UriKind.Absolute);
        return new Uri(appBaseUri, relativeAssetPath).AbsoluteUri;
    }

    private IconDefinition GetResolvedFileIcon(string fileExtension)
    {
        var icon = GetIcon(fileExtension);
        return IconDefinition.FromImage(ResolveIconAssetUrl(NavigationManager, icon.Regular.Value));
    }
    public static IconDefinition GetIcon(string fileExtension)
    {
        var extension = fileExtension?.ToLowerInvariant() ?? string.Empty;
        var source = extension switch
        {
            ".7z" or ".zip" or ".rar" or ".tar" => "/_content/Bluent.UI/assets/file-types/archive.svg",
            ".mp3" or ".wav" => "/_content/Bluent.UI/assets/file-types/audio.svg",
            ".vb" or ".js" or ".css" or ".scss" or ".cpp" or ".java" or ".py" or ".cs" => "/_content/Bluent.UI/assets/file-types/code.svg",
            ".doc" or ".docx" => "/_content/Bluent.UI/assets/file-types/docx.svg",
            ".exe" => "/_content/Bluent.UI/assets/file-types/exe.svg",
            ".razor" or ".cshtml" or ".html" => "/_content/Bluent.UI/assets/file-types/html.svg",
            ".pdf" => "/_content/Bluent.UI/assets/file-types/pdf.svg",
            ".png" or ".svg" or ".jpg" or ".jpeg" or ".tif" or ".bpm" => "/_content/Bluent.UI/assets/file-types/photo.svg",
            ".ppt" or ".pptx" => "/_content/Bluent.UI/assets/file-types/pptx.svg",
            ".txt" or ".rtf" => "/_content/Bluent.UI/assets/file-types/txt.svg",
            ".mkv" or ".mpeg" or ".mp4" => "/_content/Bluent.UI/assets/file-types/video.svg",
            ".xls" or ".xlsx" => "/_content/Bluent.UI/assets/file-types/xlsx.svg",
            ".xml" => "/_content/Bluent.UI/assets/file-types/xml.svg",
            _ => "/_content/Bluent.UI/assets/file-types/genericfile.svg"
        };

        return IconDefinition.FromImage(source);
    }
}
