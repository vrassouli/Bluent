using Bluent.Core;

namespace Bluent.UI.Interops.Abstractions;

internal interface IDataGridEventHandler : IBluentComponent
{
    Task HandleGridKeyDownAsync(string key, bool isRtl, int pageSize, bool ctrlKey);
}
