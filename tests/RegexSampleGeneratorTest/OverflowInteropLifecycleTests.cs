using Bluent.UI.Interops;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class OverflowInteropLifecycleTests
{
    [Test]
    public async Task DisposeRunsJavaScriptCleanupBeforeReleasingObjectAndModuleReferences()
    {
        var calls = new List<string>();
        var overflow = new RecordingJsObjectReference("overflow", calls);
        var module = new RecordingJsObjectReference("module", calls, (identifier, _) =>
            identifier == "Overflow.create" ? overflow : null);
        var runtime = new RecordingJsRuntime(module, calls);
        var interop = new OverflowInterop(runtime);

        await interop.InitAsync("toolbar-overflow");
        await interop.DisposeAsync();
        await interop.DisposeAsync();

        Assert.That(calls, Is.EqualTo(new[]
        {
            "runtime:import",
            "module.invoke:Overflow.create",
            "overflow.invoke:init",
            "overflow.invoke:dispose",
            "overflow.dispose",
            "module.dispose"
        }));
    }

    private sealed class RecordingJsRuntime(IJSObjectReference module, List<string> calls) : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
        {
            calls.Add($"runtime:{identifier}");
            return ValueTask.FromResult((TValue)module);
        }

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => InvokeAsync<TValue>(identifier, args);
    }

    private sealed class RecordingJsObjectReference(
        string name,
        List<string> calls,
        Func<string, object?[]?, object?>? onInvoke = null) : IJSObjectReference
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
        {
            calls.Add($"{name}.invoke:{identifier}");
            var result = onInvoke?.Invoke(identifier, args);
            return ValueTask.FromResult(result is null ? default! : (TValue)result);
        }

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => InvokeAsync<TValue>(identifier, args);

        public ValueTask DisposeAsync()
        {
            calls.Add($"{name}.dispose");
            return ValueTask.CompletedTask;
        }
    }
}
