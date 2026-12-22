using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json;

var folder = Path.GetFullPath(args[0]);
var output = Path.GetFullPath(args[1]);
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
        var types = assembly.GetExportedTypes().OrderBy(x => x.FullName).Select(type =>
        {
            var parameters = type.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static)
                .Where(p => p.CustomAttributes.Any(a =>
                    a.AttributeType.FullName == "Microsoft.AspNetCore.Components.ParameterAttribute" ||
                    a.AttributeType.FullName == "Microsoft.AspNetCore.Components.CascadingParameterAttribute"))
                .Select(p => new { p.Name, Type = p.PropertyType.FullName, Attributes = p.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x) });
            var members = type.GetMembers(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly)
                .Where(m => m.MemberType is MemberTypes.Method or MemberTypes.Property or MemberTypes.Event or MemberTypes.Field or MemberTypes.Constructor)
                .Select(m => new { Kind = m.MemberType.ToString(), m.Name, Signature = m.ToString(), Attributes = m.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x) });
            return new
            {
                Name = type.FullName,
                Kind = type.IsInterface ? "interface" : type.IsEnum ? "enum" : type.IsValueType ? "struct" : "class",
                Base = type.BaseType?.FullName,
                Interfaces = type.GetInterfaces().Select(i => i.FullName).OrderBy(x => x),
                Attributes = type.CustomAttributes.Select(a => a.AttributeType.FullName).OrderBy(x => x),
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
            Types = types
        });
    }
    catch (ReflectionTypeLoadException ex)
    {
        failures.Add(name + ": " + string.Join(" | ", ex.LoaderExceptions.Where(x => x != null).Select(x => x!.Message)));
    }
}
var report = new { Scope = "Reflection export of the five named Bluent assemblies. This is a CLR/API surface inventory, not a semantic Razor/CSS/JS/runtime compatibility verdict.", ConsumerOutput = folder, Assemblies = assemblies, Failures = failures };
Directory.CreateDirectory(Path.GetDirectoryName(output)!);
await File.WriteAllTextAsync(output, JsonSerializer.Serialize(report, new JsonSerializerOptions { WriteIndented = true }));
Console.WriteLine("Assemblies: " + assemblies.Count + "; failures: " + failures.Count + "; output: " + output);
