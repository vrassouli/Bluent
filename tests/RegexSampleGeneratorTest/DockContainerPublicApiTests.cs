using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Interops.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DockContainerPublicApiTests
{
    [Test]
    public void PublicClrTypeAndDirectParameterContractRemainStable()
    {
        var componentType = typeof(DockContainer);
        var directParameters = componentType
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.IsDefined(typeof(ParameterAttribute), inherit: false))
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(componentType.IsPublic, Is.True);
            Assert.That(componentType.FullName, Is.EqualTo("Bluent.UI.Components.DockContainer"));
            Assert.That(componentType.Assembly.GetName().Name, Is.EqualTo("Bluent.UI"));
            Assert.That(directParameters, Is.EqualTo(new[]
            {
                nameof(DockContainer.DismissOnOutsideInteraction),
                nameof(DockContainer.DockMode),
                nameof(DockContainer.DockModeChanged),
                nameof(DockContainer.DockName),
                nameof(DockContainer.DefaultSize)
            }.OrderBy(name => name, StringComparer.Ordinal)));

            var dockName = componentType.GetProperty(nameof(DockContainer.DockName))!;
            Assert.That(dockName.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(dockName.IsDefined(typeof(EditorRequiredAttribute), inherit: false), Is.True);

            Assert.That(componentType.GetProperty(nameof(DockContainer.DefaultSize))!.PropertyType, Is.EqualTo(typeof(int)));
            Assert.That(componentType.GetProperty(nameof(DockContainer.DockMode))!.PropertyType, Is.EqualTo(typeof(DockMode)));
            Assert.That(componentType.GetProperty(nameof(DockContainer.DockModeChanged))!.PropertyType,
                Is.EqualTo(typeof(EventCallback<DockMode>)));
            Assert.That(componentType.GetProperty(nameof(DockContainer.DismissOnOutsideInteraction))!.PropertyType,
                Is.EqualTo(typeof(bool)));
        });
    }

    [Test]
    public void CommonInheritedComponentParametersRemainAvailableWithoutBecomingDirectDockParameters()
    {
        var componentType = typeof(DockContainer);
        var inheritedParameters = componentType
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType != componentType &&
                               property.IsDefined(typeof(ParameterAttribute), inherit: false))
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(inheritedParameters, Is.EqualTo(new[]
        {
            "AdditionalAttributes",
            "Class",
            "DisplayTooltipArrow",
            "Style",
            "Tooltip",
            "TooltipAppearance",
            "TooltipContent",
            "TooltipPlacement"
        }.OrderBy(name => name, StringComparer.Ordinal)));

        var additionalAttributes = componentType.GetProperty("AdditionalAttributes")!;
        Assert.That(additionalAttributes.GetCustomAttribute<ParameterAttribute>(inherit: false)!.CaptureUnmatchedValues,
            Is.True);
    }

    [Test]
    public void ComputedIdAndCascadingSplitPanelAreNotConsumerSettableParameters()
    {
        var componentType = typeof(DockContainer);
        var id = componentType.GetProperty(nameof(DockContainer.Id))!;
        var splitPanel = componentType.GetProperty("SplitPanel")!;

        Assert.Multiple(() =>
        {
            Assert.That(id.DeclaringType, Is.EqualTo(typeof(BluentComponentBase)));
            Assert.That(id.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(id.IsDefined(typeof(ParameterAttribute), inherit: false), Is.False);

            Assert.That(splitPanel.IsDefined(typeof(CascadingParameterAttribute), inherit: false), Is.True);
            Assert.That(splitPanel.IsDefined(typeof(ParameterAttribute), inherit: false), Is.False);
        });
    }

    [Test]
    public void DockModeDefaultsAndPointerCallbacksRemainFrameworkContracts()
    {
        var component = new DockContainer();

        Assert.Multiple(() =>
        {
            Assert.That(component.DefaultSize, Is.EqualTo(150));
            Assert.That(component.DockMode, Is.EqualTo(DockMode.Pinned));
            Assert.That(Enum.GetNames<DockMode>(), Is.EquivalentTo(new[] { "Pinned", "Floating" }));

            Assert.That(typeof(IAsyncDisposable).IsAssignableFrom(typeof(DockContainer)), Is.True);
            Assert.That(typeof(IPointerUpEventHandler).IsAssignableFrom(typeof(DockContainer)), Is.True);
            Assert.That(typeof(IPointerMoveEventHandler).IsAssignableFrom(typeof(DockContainer)), Is.True);

            foreach (var methodName in new[] { "OnPointerUp", "OnPointerMove" })
            {
                var method = typeof(DockContainer).GetMethod(methodName, BindingFlags.Instance | BindingFlags.Public)!;
                Assert.That(method.GetCustomAttribute<JSInvokableAttribute>(), Is.Not.Null);
                Assert.That(method.IsDefined(typeof(ParameterAttribute), inherit: false), Is.False);
            }
        });
    }
}
