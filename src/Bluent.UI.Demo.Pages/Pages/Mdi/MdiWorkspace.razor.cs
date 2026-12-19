using Bluent.Core;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Services;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Demo.Pages.Pages.Mdi;

public partial class MdiWorkspace : ComponentBase
{
    private IMdiTab? _tab;
    private readonly Dictionary<string, object?> _parameterizedDocumentParameters = new();
    private bool _parameterizedDocumentOpen;
    private string _parameterizedDocumentState = "Not opened";
    private int _parameterRevision;
    private int _commandManagerGeneration;
    private string _theme = "light";
    private bool _rtl;
    private bool _reorderable = true;
    private IReadOnlyList<string>? _tabOrder;

    [Inject] private IMdiService MdiService { get; set; } = default!;

    private void ToggleTheme() => _theme = _theme == "dark" ? "light" : "dark";
    private void ToggleDirection() => _rtl = !_rtl;
    private void ToggleReordering() => _reorderable = !_reorderable;
    private void ResetTabOrder() => _tabOrder = Array.Empty<string>();

    private void OpenDoc1() => MdiService.OpenDocument<Doc1>(id: "doc1_id");
    private void OpenNewDoc1() => MdiService.OpenDocument<Doc1>();
    private void OpenNewDoc2() => MdiService.OpenDocument<Doc2>();

    private void OpenParameterizedDoc()
    {
        _parameterizedDocumentParameters.Clear();
        _parameterizedDocumentParameters[nameof(Doc1.DocumentName)] = "Parameterized document";
        _parameterizedDocumentParameters[nameof(Doc1.InitialCounter)] = 3;
        _parameterizedDocumentParameters[nameof(Doc1.CommandManager)] = new CommandManager();
        MdiService.OpenDocument<Doc1>(id: "parameterized-doc", parameters: _parameterizedDocumentParameters);
        _parameterizedDocumentOpen = true;
        _parameterizedDocumentState = "Open";
        _parameterRevision = 0;
        _commandManagerGeneration = 1;
    }

    private void ChangeDocumentParameters()
    {
        if (!_parameterizedDocumentOpen)
            return;

        _parameterRevision++;
        _parameterizedDocumentParameters[nameof(Doc1.DocumentName)] = $"Parameterized document · revision {_parameterRevision}";
        _parameterizedDocumentState = "Parameters updated";
        MdiService.TabItemStateHasChanged();
    }

    private void ReplaceDocumentCommandManager()
    {
        if (!_parameterizedDocumentOpen)
            return;

        _commandManagerGeneration++;
        _parameterizedDocumentParameters[nameof(Doc1.CommandManager)] = new CommandManager();
        _parameterizedDocumentState = "Command manager replaced";
        MdiService.TabItemStateHasChanged();
    }

    private void CloseActiveDocument()
    {
        if (_tab is null)
            return;

        if (_tab.TabId == "parameterized-doc")
        {
            _parameterizedDocumentOpen = false;
            _parameterizedDocumentState = "Closed";
        }

        MdiService.CloseDocument(_tab.TabId);
    }

    private void OnTabChanged(IMdiTab? tab) => _tab = tab;

    private Task OnTabOrderChanged(IReadOnlyList<string> order)
    {
        _tabOrder = order.ToArray();
        return Task.CompletedTask;
    }
}
