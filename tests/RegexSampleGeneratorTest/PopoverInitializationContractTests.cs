using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;

namespace RegexSampleGeneratorTest;

public sealed class PopoverInitializationContractTests
{
    [Test]
    public void MissingServiceDiagnosticNamesPopoverService()
    {
        var popover = new Popover();
        typeof(Popover).GetProperty(nameof(Popover.Trigger))!.SetValue(
            popover, (RenderFragment)(builder => builder.AddContent(0, "trigger")));
        typeof(Popover).GetProperty(nameof(Popover.Surface))!.SetValue(
            popover, (RenderFragment)(builder => builder.AddContent(0, "surface")));

        var onInitialized = typeof(Popover).GetMethod(
            "OnInitialized", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var invocation = Assert.Throws<TargetInvocationException>(
            () => onInitialized.Invoke(popover, null));

        Assert.That(invocation?.InnerException, Is.TypeOf<InvalidOperationException>());
        Assert.That(invocation!.InnerException!.Message, Does.Contain(nameof(IPopoverService)));
        Assert.That(invocation.InnerException.Message, Does.Not.Contain("ITooltipService"));
    }
}