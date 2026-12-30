using System.Globalization;
using Bluent.UI.Extensions;
using Bluent.UI.Utilities;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

[NonParallelizable]
public class AppBusyIndicatorTests
{
    [Test]
    public void BusyStateChangesOnlyAtAggregateBoundaries()
    {
        using var provider = CreateServices().BuildServiceProvider();
        var indicator = provider.GetRequiredService<IBusyIndicator>();
        var states = new List<bool>();
        indicator.StatusChanged += (_, args) => states.Add(args.IsBusy);

        indicator.SetBusy();
        indicator.SetBusy();
        indicator.SetBusy();
        indicator.SetIdeal();
        indicator.SetIdeal();

        Assert.Multiple(() =>
        {
            Assert.That(indicator.IsBusy, Is.True);
            Assert.That(states, Is.EqualTo(new[] { true }));
        });

        indicator.SetIdeal();

        Assert.Multiple(() =>
        {
            Assert.That(indicator.IsBusy, Is.False);
            Assert.That(states, Is.EqualTo(new[] { true, false }));
        });
    }

    [Test]
    public void UnmatchedReleaseDoesNotUnderflowOrRaiseAnEvent()
    {
        using var provider = CreateServices().BuildServiceProvider();
        var indicator = provider.GetRequiredService<IBusyIndicator>();
        var states = new List<bool>();
        indicator.StatusChanged += (_, args) => states.Add(args.IsBusy);

        indicator.SetIdeal();
        indicator.SetIdeal();
        indicator.SetBusy();
        indicator.SetIdeal();
        indicator.SetIdeal();
        indicator.SetBusy();

        Assert.Multiple(() =>
        {
            Assert.That(indicator.IsBusy, Is.True);
            Assert.That(states, Is.EqualTo(new[] { true, false, true }));
        });
    }

    [Test]
    public void ReentrantSubscriberCannotReorderAggregateTransitions()
    {
        using var provider = CreateServices().BuildServiceProvider();
        var indicator = provider.GetRequiredService<IBusyIndicator>();
        var firstSubscriberStates = new List<bool>();
        var secondSubscriberStates = new List<bool>();

        indicator.StatusChanged += (_, args) =>
        {
            firstSubscriberStates.Add(args.IsBusy);
            if (args.IsBusy)
                indicator.SetIdeal();
        };
        indicator.StatusChanged += (_, args) => secondSubscriberStates.Add(args.IsBusy);

        indicator.SetBusy();

        Assert.Multiple(() =>
        {
            Assert.That(indicator.IsBusy, Is.False);
            Assert.That(firstSubscriberStates, Is.EqualTo(new[] { true, false }));
            Assert.That(secondSubscriberStates, Is.EqualTo(new[] { true, false }));
        });
    }

    [Test]
    public void ConcurrentOperationsRemainBalancedAndPublishOrderedTransitions()
    {
        using var provider = CreateServices().BuildServiceProvider();
        var indicator = provider.GetRequiredService<IBusyIndicator>();
        var states = new List<bool>();
        var eventSync = new object();
        indicator.StatusChanged += (_, args) =>
        {
            lock (eventSync)
                states.Add(args.IsBusy);
        };

        Parallel.For(0, 2_000, _ =>
        {
            indicator.SetBusy();
            indicator.SetIdeal();
        });

        lock (eventSync)
        {
            Assert.That(indicator.IsBusy, Is.False);
            Assert.That(states.Count, Is.GreaterThan(0));
            Assert.That(states.Count % 2, Is.EqualTo(0));
            Assert.That(states.Where((state, index) => state != (index % 2 == 0)), Is.Empty);
        }
    }

    [Test]
    public void ExistingCustomImplementationsDoNotNeedToImplementSnapshotProperty()
    {
        IBusyIndicator indicator = new LegacyBusyIndicator();

        Assert.That(indicator.IsBusy, Is.False);
    }

    [Test]
    public async Task InitialBusyStateRendersWithLocalizedAccessibleName()
    {
        var originalCulture = CultureInfo.CurrentUICulture;
        CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
        try
        {
            using var provider = CreateServices().BuildServiceProvider();
            var indicator = provider.GetRequiredService<IBusyIndicator>();
            indicator.SetBusy();

            await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
            var markup = string.Empty;
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<AppBusyIndicator>();
                await component.QuiescenceTask;
                markup = component.ToHtmlString();
            });

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("role=\"progressbar\""));
                Assert.That(System.Net.WebUtility.HtmlDecode(markup), Does.Contain("aria-label=\"برنامه مشغول است\""));
                Assert.That(markup, Does.Contain("inset-inline: 0"));
                Assert.That(markup, Does.Not.Contain("aria-valuenow="));
                Assert.That(markup, Does.Not.Contain("aria-live="));
            });
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalCulture;
        }
    }

    [Test]
    public async Task AriaLabelOverrideAndLegacyStyleParameterArePreserved()
    {
        using var provider = CreateServices().BuildServiceProvider();
        provider.GetRequiredService<IBusyIndicator>().SetBusy();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<AppBusyIndicator>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(AppBusyIndicator.AriaLabel)] = "Loading account data",
                    [nameof(AppBusyIndicator.Style)] = "position: fixed; inset-inline: 4px; top: 8px;"
                }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Loading account data\""));
            Assert.That(markup, Does.Contain("position: fixed; inset-inline: 4px; top: 8px;"));
        });
    }

    [Test]
    public async Task BackgroundStateChangesAreDispatchedThroughRenderer()
    {
        using var provider = CreateServices().BuildServiceProvider();
        var indicator = provider.GetRequiredService<IBusyIndicator>();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<AppBusyIndicator>();
            await root.QuiescenceTask;
        });

        await Task.Run(indicator.SetBusy);
        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(() => markup = root.ToHtmlString());

        Assert.That(markup, Does.Contain("role=\"progressbar\""));
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddLocalization();
        services.AddBluentUI();
        services.AddBluentUtilities();
        return services;
    }

    private sealed class LegacyBusyIndicator : IBusyIndicator
    {
        public event EventHandler<Bluent.UI.Utilities.Services.Events.BusyIndicatorStatusChangedEventArgs>? StatusChanged;
        public void SetBusy() => StatusChanged?.Invoke(this, new Bluent.UI.Utilities.Services.Events.BusyIndicatorStatusChangedEventArgs(true));
        public void SetIdeal() => StatusChanged?.Invoke(this, new Bluent.UI.Utilities.Services.Events.BusyIndicatorStatusChangedEventArgs(false));
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
