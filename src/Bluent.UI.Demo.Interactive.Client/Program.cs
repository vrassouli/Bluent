using Bluent.UI.Utilities.Extensions;
using Bluent.UI.Extensions;
using Bluent.UI.Demo.Pages.Components;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

var builder = WebAssemblyHostBuilder.CreateDefault(args);

builder.Services.AddBluentUI();
builder.Services.AddBluentUtilities();
builder.Services.AddSingleton<IPropertyEditorProvider, PropertyEditorDemoProvider>();
builder.Services.AddSingleton<IPropertyEditorTypeRegistry, PropertyEditorDemoTypeRegistry>();

await builder.Build().RunAsync();
