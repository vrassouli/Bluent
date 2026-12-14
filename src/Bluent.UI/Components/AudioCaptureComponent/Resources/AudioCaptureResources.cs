using System.Globalization;
using System.Resources;

namespace Bluent.UI.Components.AudioCaptureComponent.Resources;

internal static class AudioCaptureResources
{
    private static readonly ResourceManager Manager = new(
        "Bluent.UI.Components.AudioCaptureComponent.Resources.AudioCaptureResources",
        typeof(AudioCaptureResources).Assembly);

    internal static string Get(string name) =>
        Manager.GetString(name, CultureInfo.CurrentUICulture) ?? name;
}
