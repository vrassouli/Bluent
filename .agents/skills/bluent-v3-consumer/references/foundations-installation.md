# Installation and setup — Bluent 3.0.0

The package projects target net10.0. Use a .NET 10 consuming application.

Install only required packages:

    dotnet add package Bluent.UI --version 3.0.0
    dotnet add package Bluent.UI.Charts --version 3.0.0
    dotnet add package Bluent.UI.Diagrams --version 3.0.0
    dotnet add package Bluent.UI.Utilities --version 3.0.0

Bluent.UI.Core is normally transitive through Bluent.UI and feature packages. Add it directly only when the application consumes a Core API directly. Keep all Bluent package versions aligned.

Common namespace roots include Bluent.UI.Components, Bluent.UI.Extensions, Bluent.UI.Services.Abstractions, Bluent.UI.Charts.Components, Bluent.UI.Diagrams.Components and Bluent.UI.Utilities.Components. Use the namespace recorded for the selected component in manifest.json.

Register the UI services:

    using Bluent.UI.Extensions;
    builder.Services.AddBluentUI();

The documented default lifetime is Scoped. For service-driven overlays, mount exactly one Containers component in the active interactive layout/DI scope. Do not mount it on every routed page. Static SSR alone does not provide an interactive renderer for service-driven overlays.

Do not invent manual CSS/JS asset paths. Follow the package's Blazor static-web-asset conventions and the current package README when explicit asset inclusion is required.


## Utilities services

When using MDI or AppBusyIndicator, register the separate Utilities services:

~~~csharp
using Bluent.UI.Utilities.Extensions;
builder.Services.AddBluentUtilities();
~~~

AddBluentUtilities has a default Scoped lifetime and registers IMdiService and IBusyIndicator. AddBluentUI does not register these Utilities services.
