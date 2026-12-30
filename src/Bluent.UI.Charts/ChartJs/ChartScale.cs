using System.Text.Json.Serialization;

namespace Bluent.UI.Charts.ChartJs;

public class ChartScale
{
    public string Key { get; }

    public bool Display { get; internal set; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ChartTitlePlugin? Title { get; internal set; }

    public ChartScale(string key, bool display, string? title)
    {
        Key = key;
        Update(display, title);
    }

    internal void Update(bool display, string? title)
    {
        Display = display;

        if (string.IsNullOrEmpty(title))
        {
            Title = null;
            return;
        }

        if (Title is null)
        {
            Title = new ChartTitlePlugin(true, title);
            return;
        }

        Title.Display = true;
        Title.Text = title;
    }
}
