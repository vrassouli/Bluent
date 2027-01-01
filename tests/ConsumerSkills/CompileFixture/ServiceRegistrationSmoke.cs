using Bluent.UI.Extensions;
using Bluent.UI.Utilities.Extensions;
using Microsoft.Extensions.DependencyInjection;

namespace Bluent.ConsumerSkill.CompileFixture;

public static class ServiceRegistrationSmoke
{
    public static IServiceCollection RegisterBluent(IServiceCollection services)
    {
        services.AddBluentUI();
        services.AddBluentUtilities();
        return services;
    }
}
