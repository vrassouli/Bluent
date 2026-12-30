using System.Reflection;
using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class AudioCaptureRenderSemanticsTests
{
    [Test]
    public async Task RendersNativeToggleButtonPlaybackHostAndPoliteStatusRegion()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(AudioCapture.Text)] = "Start recording",
            [nameof(AudioCapture.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "audio-capture-test",
                ["dir"] = "rtl",
                ["data-testid"] = "audio-capture"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-audio-capture"));
            Assert.That(markup, Does.Contain("id=\"audio-capture-test\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("data-testid=\"audio-capture\""));
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-pressed=\"false\""));
            Assert.That(markup, Does.Contain("Start recording"));
            Assert.That(markup, Does.Contain("class=\"play-list pt-2\""));
            Assert.That(markup, Does.Contain("role=\"status\""));
            Assert.That(markup, Does.Contain("aria-live=\"polite\""));
            Assert.That(markup, Does.Contain("aria-atomic=\"true\""));
        });
    }

    [Test]
    public void PreservesTheExistingPublicParameterContract()
    {
        var parameters = typeof(AudioCapture)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            nameof(AudioCapture.Appearance),
            nameof(AudioCapture.CaptureEnded),
            nameof(AudioCapture.CaptureStarted),
            nameof(AudioCapture.Format),
            nameof(AudioCapture.Icon),
            nameof(AudioCapture.NotAvailable),
            nameof(AudioCapture.NotSupported),
            nameof(AudioCapture.Text)
        }));

        Assert.Multiple(() =>
        {
            Assert.That(typeof(AudioCapture).GetProperty(nameof(AudioCapture.Format))?.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(AudioCapture).GetProperty(nameof(AudioCapture.CaptureEnded))?.PropertyType, Is.EqualTo(typeof(EventCallback<byte[]>)));
            Assert.That(typeof(AudioCapture).GetMethod("OnAudioCaptureErrorAsync", BindingFlags.Instance | BindingFlags.Public), Is.Null);
            Assert.That(typeof(AudioCapture).GetMethod("OnAudioCaptured", BindingFlags.Instance | BindingFlags.Public), Is.Not.Null,
                "The existing JS callback method remains available for compatibility.");
        });
    }

    [Test]
    public void ShipsLogicalResponsivePlaybackAndStatusStyles()
    {
        var root = GetRepositoryRoot();
        var stylesheet = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI", "Styles", "Components", "_audio-capture.scss"));
        var entry = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI", "Styles", "Components", "components.scss"));

        Assert.Multiple(() =>
        {
            Assert.That(entry, Does.Contain("@import \"_audio-capture.scss\""));
            Assert.That(stylesheet, Does.Contain("min-inline-size: 0"));
            Assert.That(stylesheet, Does.Contain("inline-size: min(100%, 28rem)"));
            Assert.That(stylesheet, Does.Contain("max-inline-size: 100%"));
            Assert.That(stylesheet, Does.Contain("overflow-wrap: anywhere"));
            Assert.That(stylesheet, Does.Contain("--colorNeutralForeground2"));
            Assert.That(stylesheet, Does.Not.Contain("width: 300px"));
        });
    }

    [Test]
    public void LocalizesStatusMessagesForEnglishAndPersian()
    {
        var resourceType = typeof(AudioCapture).Assembly.GetType("Bluent.UI.Components.AudioCaptureComponent.Resources.AudioCaptureResources");
        Assert.That(resourceType, Is.Not.Null);
        var get = resourceType!.GetMethod("Get", BindingFlags.Static | BindingFlags.NonPublic);
        Assert.That(get, Is.Not.Null);
        var originalCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("en-US");
            var english = (string?)get!.Invoke(null, ["RecordingStarted"]);
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var persian = (string?)get.Invoke(null, ["RecordingStarted"]);
            Assert.Multiple(() =>
            {
                Assert.That(english, Is.EqualTo("Recording started."));
                Assert.That(persian, Is.EqualTo("ضبط صدا آغاز شد."));
                Assert.That(persian, Is.Not.EqualTo(english));
            });
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalCulture;
        }
    }

    [Test]
    public void MediaCaptureSourceOwnsMimeNegotiationErrorsAndResourceCleanup()
    {
        var root = GetRepositoryRoot();
        var mediaCapture = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Scripts", "src", "AudioCapture", "MediaCapture.ts"));
        var audioCapture = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Scripts", "src", "AudioCapture", "AudioCapture.ts"));
        var interop = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI", "Interops", "AudioCaptureInterop.cs"));

        Assert.Multiple(() =>
        {
            Assert.That(mediaCapture, Does.Contain("typeof MediaRecorder !== \"undefined\""));
            Assert.That(mediaCapture, Does.Contain("MediaRecorder.isTypeSupported(format)"));
            Assert.That(mediaCapture, Does.Contain("new MediaRecorder(stream)"));
            Assert.That(mediaCapture, Does.Contain("recorder?.mimeType"));
            Assert.That(mediaCapture, Does.Contain("track.stop()"));
            Assert.That(mediaCapture, Does.Contain("permission-denied"));
            Assert.That(mediaCapture, Does.Contain("device-unavailable"));
            Assert.That(audioCapture, Does.Contain("window.URL.createObjectURL(data)"));
            Assert.That(audioCapture, Does.Contain("window.URL.revokeObjectURL(this._audioUrl)"));
            Assert.That(interop, Does.Contain("InvokeVoidAsync(\"dispose\")"));
        });
    }

    private static string GetRepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<AudioCapture>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }
}
