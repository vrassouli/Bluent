using Bluent.UI.Components.DrawerComponent.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class DrawerContent
{
    [Parameter] public RenderFragment? ChildContent { get; set; } = default!;
    [Parameter] public RenderFragment? FooterContent { get; set; }
    [Parameter] public Type? ContentComponentType { get; set; } = default!;
    [Parameter] public IDictionary<string, object?>? ContentParameters { get; set; }
    [Parameter] public string Title { get; set; } = default!;
    [Parameter] public bool ShowDismissButton { get; set; } = true;
    [Parameter] public string? DismissButtonLabel { get; set; }
    [CascadingParameter] public Drawer? Drawer { get; set; }

    [Inject] private IStringLocalizer<DrawerResources> Localizer { get; set; } = default!;

    private string GetDismissButtonAccessibleName()
    {
        if (!string.IsNullOrWhiteSpace(DismissButtonLabel))
            return DismissButtonLabel;

        if (!string.IsNullOrWhiteSpace(Drawer?.CloseButtonLabel))
            return Drawer.CloseButtonLabel;

        return string.IsNullOrWhiteSpace(Title)
            ? Localizer["Dismiss"].Value
            : Localizer["DismissTitle", Title].Value;
    }

    private void CloseHandler()
    {
        Drawer?.Close();
    }
}
