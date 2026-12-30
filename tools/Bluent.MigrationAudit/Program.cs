using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json;

var folder = Path.GetFullPath(args[0]);
var output = Path.GetFullPath(args[1]);
var repositoryRoot = Path.GetFullPath(Directory.GetCurrentDirectory());
var consumerOutput = Path.GetRelativePath(repositoryRoot, folder).Replace('\\', '/');
if (consumerOutput == ".." || consumerOutput.StartsWith("../", StringComparison.Ordinal))
    throw new InvalidOperationException("Consumer output must be inside the repository migration sample.");
static object[] GenericParameterDetails(IEnumerable<Type> parameters) => parameters
    .Select(parameter => (object)new
    {
        Name = parameter.Name,
        Attributes = parameter.GenericParameterAttributes.ToString(),
        Constraints = parameter.GetGenericParameterConstraints()
            .Select(constraint => constraint.FullName ?? constraint.ToString())
            .OrderBy(constraint => constraint)
    })
    .ToArray();

static string FormatAttributeArgument(CustomAttributeTypedArgument argument)
{
    if (argument.Value is IEnumerable<CustomAttributeTypedArgument> values)
        return "[" + string.Join(",", values.Select(FormatAttributeArgument)) + "]";
    if (argument.Value is Type argumentType)
        return argumentType.FullName ?? argumentType.Name;
    return Convert.ToString(argument.Value, System.Globalization.CultureInfo.InvariantCulture) ?? "null";
}

static bool IsReferenceTypeNode(Type type)
{
    if (type.IsPointer || type.IsByRef)
        return false;

    if (type.IsGenericParameter)
        return (type.GenericParameterAttributes & GenericParameterAttributes.NotNullableValueTypeConstraint) == 0;

    return !type.IsValueType;
}

static bool HasNullableReferenceNode(Type type)
{
    if (IsReferenceTypeNode(type))
        return true;

    if (type.HasElementType && type.GetElementType() is { } elementType && HasNullableReferenceNode(elementType))
        return true;

    return type.IsGenericType && type.GetGenericArguments().Any(HasNullableReferenceNode);
}

static object NullabilityShape(NullabilityInfo info) => new
{
    Type = info.Type.FullName ?? info.Type.Name,
    ReferenceTypeNode = IsReferenceTypeNode(info.Type),
    ReadState = info.ReadState.ToString(),
    WriteState = info.WriteState.ToString(),
    ElementType = info.ElementType is null ? null : NullabilityShape(info.ElementType),
    GenericTypeArguments = info.GenericTypeArguments.Select(NullabilityShape).ToArray()
};

static object? NullableContextDetails(PropertyInfo property, Assembly assembly)
{
    var scopes = new (string Name, IEnumerable<CustomAttributeData> Attributes)[]
    {
        ("Property", CustomAttributeData.GetCustomAttributes(property)),
        ("DeclaringType", property.DeclaringType is null
            ? Array.Empty<CustomAttributeData>()
            : CustomAttributeData.GetCustomAttributes(property.DeclaringType)),
        ("Module", CustomAttributeData.GetCustomAttributes(property.Module)),
        ("Assembly", CustomAttributeData.GetCustomAttributes(assembly))
    };

    foreach (var scope in scopes)
    {
        var attribute = scope.Attributes.FirstOrDefault(item =>
            item.AttributeType.FullName == "System.Runtime.CompilerServices.NullableContextAttribute");
        if (attribute is null)
            continue;

        return new
        {
            Scope = scope.Name,
            Arguments = attribute.ConstructorArguments.Select(FormatAttributeArgument).ToArray()
        };
    }

    return null;
}

static object[] EnumValueDetails(Type type) => type.IsEnum
    ? type.GetFields(BindingFlags.Public | BindingFlags.Static)
        .Where(field => field.IsLiteral)
        .OrderBy(field => field.Name)
        .Select(field => (object)new
        {
            Name = field.Name,
            Value = Convert.ToString(field.GetRawConstantValue(), System.Globalization.CultureInfo.InvariantCulture)
        })
        .ToArray()
    : Array.Empty<object>();

var names = new[] { "Bluent.UI", "Bluent.Core", "Bluent.UI.Charts", "Bluent.UI.Diagrams", "Bluent.UI.Utilities" };
AssemblyLoadContext.Default.Resolving += (_, name) =>
{
    var candidate = Path.Combine(folder, name.Name + ".dll");
    return File.Exists(candidate) ? AssemblyLoadContext.Default.LoadFromAssemblyPath(candidate) : null;
};
var assemblies = new List<object>();
var failures = new List<string>();
foreach (var name in names)
{
    var path = Path.Combine(folder, name + ".dll");
    if (!File.Exists(path)) { failures.Add(name + ": missing"); continue; }
    try
    {
        var assembly = AssemblyLoadContext.Default.LoadFromAssemblyPath(path);
        var exportedTypes = assembly.GetExportedTypes().OrderBy(x => x.FullName).ToArray();
        var componentTags = exportedTypes
            .Where(type => type.IsClass && !type.IsAbstract &&
                type.GetInterfaces().Any(contract => contract.FullName == "Microsoft.AspNetCore.Components.IComponent"))
            .Select(type => new
            {
                Type = type.FullName,
                Namespace = type.Namespace,
                ClrName = type.Name,
                TagName = type.Name.Split('`')[0],
                IsGeneric = type.IsGenericTypeDefinition
            })
            .ToArray();
        var types = exportedTypes.Select(type =>
        {
            var parameters = type.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static)
                .Where(p => p.CustomAttributes.Any(a =>
                    a.AttributeType.FullName == "Microsoft.AspNetCore.Components.ParameterAttribute" ||
                    a.AttributeType.FullName == "Microsoft.AspNetCore.Components.CascadingParameterAttribute"))
                .Select(p => new
                {
                    p.Name,
                    Type = p.PropertyType.FullName,
                    Declaring = p.DeclaringType?.FullName,
                    Attributes = p.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x),
                    NullableMetadata = p.CustomAttributes
                        .Where(a => a.AttributeType.FullName == "System.Runtime.CompilerServices.NullableAttribute")
                        .Select(a => new
                        {
                            Name = a.AttributeType.FullName,
                            Arguments = a.ConstructorArguments.Select(FormatAttributeArgument).ToArray()
                        })
                        .OrderBy(a => a.Name),
                    NullableContextMetadata = NullableContextDetails(p, assembly),
                    NullabilityRelevant = HasNullableReferenceNode(p.PropertyType),
                    NullabilityShape = NullabilityShape(new NullabilityInfoContext().Create(p)),
                    DefaultValueMetadata = p.CustomAttributes
                        .Where(a => a.AttributeType.FullName == "System.ComponentModel.DefaultValueAttribute")
                        .Select(a => a.ConstructorArguments.Select(argument =>
                            Convert.ToString(argument.Value, System.Globalization.CultureInfo.InvariantCulture)).ToArray()),
                    EditorRequired = p.CustomAttributes.Any(a => a.AttributeType.FullName == "Microsoft.AspNetCore.Components.EditorRequiredAttribute"),
                    RequiredMember = p.CustomAttributes.Any(a => a.AttributeType.FullName == "System.Runtime.CompilerServices.RequiredMemberAttribute"),
                    Writable = p.SetMethod?.IsPublic == true,
                    InitOnly = p.SetMethod?.ReturnParameter.GetRequiredCustomModifiers().Any(modifier => modifier.FullName == "System.Runtime.CompilerServices.IsExternalInit") == true,
                    EventCallback = p.PropertyType.FullName == "Microsoft.AspNetCore.Components.EventCallback" ||
                        (p.PropertyType.IsGenericType && p.PropertyType.GetGenericTypeDefinition().FullName == "Microsoft.AspNetCore.Components.EventCallback`1")
                });
            var members = type.GetMembers(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                .Where(m => m.MemberType is MemberTypes.Method or MemberTypes.Property or MemberTypes.Event or MemberTypes.Field or MemberTypes.Constructor)
                .Select(m => new
                {
                    Kind = m.MemberType.ToString(),
                    m.Name,
                    Signature = m.ToString(),
                    Attributes = m.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x),
                    GenericParameters = m is MethodInfo method && method.IsGenericMethodDefinition
                        ? GenericParameterDetails(method.GetGenericArguments())
                        : Array.Empty<object>()
                });
            return new
            {
                Name = type.FullName,
                Kind = type.IsInterface ? "interface" : type.IsEnum ? "enum" : type.IsValueType ? "struct" : "class",
                Base = type.BaseType?.FullName,
                Interfaces = type.GetInterfaces().Where(i => i.IsVisible).Select(i => i.FullName).OrderBy(x => x),
                Attributes = type.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x),
                GenericParameters = type.IsGenericTypeDefinition
                    ? GenericParameterDetails(type.GetGenericArguments())
                    : Array.Empty<object>(),
                EnumValues = EnumValueDetails(type),
                ComponentParameters = parameters,
                Members = members
            };
        }).ToList();
        assemblies.Add(new
        {
            Name = name,
            Identity = assembly.GetName().FullName,
            Version = assembly.GetName().Version?.ToString(),
            References = assembly.GetReferencedAssemblies().OrderBy(x => x.Name).Select(x => new { x.Name, Version = x.Version?.ToString() }),
            ComponentTags = componentTags,
            Types = types
        });
    }
    catch (ReflectionTypeLoadException ex)
    {
        failures.Add(name + ": " + string.Join(" | ", ex.LoaderExceptions.Where(x => x != null).Select(x => x!.Message)));
    }
}
var report = new { Scope = "Reflection export of the five named Bluent assemblies. This is a CLR/API surface inventory, not a semantic Razor/CSS/JS/runtime compatibility verdict.", ConsumerOutput = consumerOutput, Assemblies = assemblies, Failures = failures };
Directory.CreateDirectory(Path.GetDirectoryName(output)!);
await File.WriteAllTextAsync(output, JsonSerializer.Serialize(report, new JsonSerializerOptions { WriteIndented = true }));
Console.WriteLine("Assemblies: " + assemblies.Count + "; failures: " + failures.Count + "; output: " + output);
