using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class ContainersHostTests
{
    [Test]
    public void ContainersDoesNotIntroduceAComponentParameterContract()
    {
        var parameters = typeof(Containers)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(parameters, Is.Empty);
    }

    [Test]
    public void RegistryRejectsASecondHostAndAllowsAReplacementAfterDisposal()
    {
        var registry = new ContainersHostRegistry();
        var first = registry.Acquire();

        Assert.Throws<InvalidOperationException>(() => registry.Acquire());

        first.Dispose();
        first.Dispose();

        using var replacement = registry.Acquire();
        Assert.That(replacement, Is.Not.Null);
    }

    [Test]
    public void RegistryIsScopedRatherThanSharedBetweenIndependentScopes()
    {
        var services = CreateServices();
        using var provider = services.BuildServiceProvider();
        using var firstScope = provider.CreateScope();
        using var secondScope = provider.CreateScope();

        var first = firstScope.ServiceProvider.GetRequiredService<ContainersHostRegistry>();
        var second = secondScope.ServiceProvider.GetRequiredService<ContainersHostRegistry>();

        Assert.That(first, Is.Not.SameAs(second));

        using var firstLease = first.Acquire();
        using var secondLease = second.Acquire();

        Assert.Throws<InvalidOperationException>(() => first.Acquire());
    }

    [Test]
    public async Task ContainersRootCanBeMountedAgainAfterRendererDisposal()
    {
        var services = CreateServices();
        using var provider = services.BuildServiceProvider();
        using var scope = provider.CreateScope();

        await using (var firstRenderer = new HtmlRenderer(
            scope.ServiceProvider,
            scope.ServiceProvider.GetRequiredService<ILoggerFactory>()))
        {
            await firstRenderer.Dispatcher.InvokeAsync(async () =>
            {
                var root = await firstRenderer.RenderComponentAsync<Containers>();
                await root.QuiescenceTask;
            });
        }

        await using var replacementRenderer = new HtmlRenderer(
            scope.ServiceProvider,
            scope.ServiceProvider.GetRequiredService<ILoggerFactory>());

        await replacementRenderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await replacementRenderer.RenderComponentAsync<Containers>();
            await root.QuiescenceTask;
        });
    }

    [Test]
    public async Task TwoContainersRootsInOneRendererScopeFailFast()
    {
        var services = CreateServices();
        using var provider = services.BuildServiceProvider();
        using var scope = provider.CreateScope();
        await using var renderer = new HtmlRenderer(
            scope.ServiceProvider,
            scope.ServiceProvider.GetRequiredService<ILoggerFactory>());

        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var root = await renderer.RenderComponentAsync<DuplicateContainersHost>();
                await root.QuiescenceTask;
            }));

        Assert.That(exception!.Message, Does.Contain("Only one <Containers /> host"));
        Assert.That(exception.Message, Does.Contain("interactive Bluent DI scope"));
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }

    private sealed class DuplicateContainersHost : ComponentBase
    {
        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<Containers>(0);
            builder.CloseComponent();
            builder.OpenComponent<Containers>(1);
            builder.CloseComponent();
        }
    }
}
