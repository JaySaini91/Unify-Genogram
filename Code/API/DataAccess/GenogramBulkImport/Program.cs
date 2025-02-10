using Microsoft.Azure.Functions.Worker.Builder;
using Microsoft.Extensions.Hosting;
using Genogram.Common.Options;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using GenogramBulkImport;
using Microsoft.Extensions.Logging;
using GenogramBulkImport.Interface;
using GenogramBulkImport.Services;

using Genogram.Common.Services;
using Genogram.Common.Data;
using Genogram.Common.Models;
using Genogram.Common.Data.Interfaces;
using Genogram.Common.Data.DataStore;


var builder = FunctionsApplication.CreateBuilder(args);

builder.ConfigureFunctionsWebApplication();
var host = new HostBuilder()
    .ConfigureFunctionsWebApplication()
    .ConfigureAppConfiguration(configBuilder =>
    {
        configBuilder.AddEnvironmentVariables();
        configBuilder.AddCommandLine(args);
        configBuilder.AddJsonFile("appsettings.json", optional: true, reloadOnChange: true);
        configBuilder.AddJsonFile("local.settings.json", optional: true, reloadOnChange: true);
        configBuilder.AddUserSecrets<DataSync>();

    })
     .ConfigureServices((context, services) =>
     {

         services.Configure<LoggerFilterOptions>(options =>
         {
             // The Application Insights SDK adds a default logging filter that instructs ILogger to capture only Warning and more severe logs. Application Insights requires an explicit override.
             // Log levels can also be configured using appsettings.json. For more information, see https://learn.microsoft.com/en-us/azure/azure-monitor/app/worker-service#ilogger-logs
             LoggerFilterRule? toRemove = options?.Rules?.FirstOrDefault(rule => rule.ProviderName
                 == "Microsoft.Extensions.Logging.ApplicationInsights.ApplicationInsightsLoggerProvider");

             if (toRemove is not null)
             {
                 options.Rules.Remove(toRemove);
             }
         });
         var serviceProvider = services.BuildServiceProvider();
         var configuration = serviceProvider.GetService<IConfiguration>();
         if (configuration == null)
         {
             throw new Exception("Unable to instantiate configuration. Error. Exiting...");
         }
         services.AddSingleton(configuration);
         services.AddLogging();
         services.AddScoped<UserContext>();
         services.AddScoped<ITokenService, TokenService>();
         services.AddScoped<GremlinQuerySourceFactory>();
         services.AddScoped<ICosmosDbService, CosmosDbService>();
         services.AddScoped<IGenogramDataStore, GenogramDataStore>();
         services.AddScoped<IDataSyncService, DataSyncService>();      
         services.AddOptions<CosmosDBConfiguration>()
                 .Configure<IConfiguration>((settings, configuration) =>
                 {
                     configuration.GetSection("CosmosDBSettings").Bind(settings);
                 });
         //var BlobAccountName = configuration.GetRequiredSection(APPLICATION_CONFIG_SECTION+ ":BlobStorageName").Value;
         //services.AddSingleton<BlobServiceClient>(x => new BlobServiceClient(new Uri($"https://{BlobAccountName}.blob.core.windows.net"),
         //                                      new DefaultAzureCredential()));
         services.AddOptions<OdsDBSettings>()
                  .Configure<IConfiguration>((settings, configuration) =>
                  {
                      configuration.GetSection("OdsDbSettings").Bind(settings);
                  });

     });

   


host.Build().Run();
