
using DataAccess.Data;

using ExRam.Gremlinq.Providers.Core;
using Genogram.Common.Miscellaneous.Interfaces;
using Genogram.Common.Miscellaneous;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Providers.CosmosDb.AspNet;
using Microsoft.Extensions.DependencyInjection;

using ExRam.Gremlinq.Support.NewtonsoftJson;
using System;
using System.Linq;
using ExRam.Gremlinq.Core;
using Genogram.Common.Options;
using Newtonsoft.Json.Serialization;
using Newtonsoft.Json;
using Genogram.Common.Helpers;
using Genogram.Common.Models;
using Genogram.Common.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddConsole();


var configuration = builder.Configuration;
if (configuration == null)
{
    throw new Exception("Unable to instantiate configuration. Error. Exiting...");
}

var Host = configuration["CosmosDbSettings:Host"];
var PrimaryKey = configuration["CosmosDbSettings:PrimaryKey"];
var Database = configuration["CosmosDbSettings:DatabaseName"];
var Container = configuration["CosmosDbSettings:ContainerName"];


//builder.Services.AddGremlinq(setup =>
//                        setup.UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>((config, section) => config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
//                                                                , Database
//                                                                , Container)
//                                                                .AuthenticateBy(PrimaryKey)
//                                                                .WithPartitionKey(x=>x.pk)
//                                                                .UseNewtonsoftJson()
//)
//);



builder.Services.AddSingleton(configuration);

builder.Services.AddOptions<CosmosDBConfiguration>()
    .Configure<IConfiguration>((settings, configuration) =>
    {
        configuration.GetSection("CosmosDbSettings").Bind(settings);
    });

builder.Services.AddScoped<UserContext>();

builder.Services.AddScoped<IMapper, Mapper>();

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<GremlinQuerySourceFactory>();
builder.Services.AddScoped<ICosmosDbService, CosmosDbService>();











// Add services to the container.
//builder.Services.AddSingleton((provider) =>
//{
//    var Host = configuration["CosmosDbSettings:Host"];
//    var PrimaryKey = configuration["CosmosDbSettings:PrimaryKey"];
//    var Database = configuration["CosmosDbSettings:DatabaseName"];
//    var Container = configuration["CosmosDbSettings:ContainerName"];
//    bool EnableSSL = bool.Parse(configuration["CosmosDbSettings:EnableSSL"]);
//    int Port = int.Parse(configuration["CosmosDbSettings:Port"]);
//    var loggerFactory = LoggerFactory.Create(builder =>
//    {
//        builder.AddConsole();
//    });

//    string containerLink = "/dbs/" + Database + "/colls/" + Container;
//    Console.WriteLine($"Connecting to: host: {Host}, port: {Port}, container: {containerLink}, ssl: {EnableSSL}");
//    var gremlinServer = new GremlinServer(Host, Port, enableSsl: EnableSSL,
//                                            username: containerLink,
//                                            password: PrimaryKey);
//    ConnectionPoolSettings connectionPoolSettings = new ConnectionPoolSettings()
//    {
//        MaxInProcessPerConnection = 10,
//        PoolSize = 30,
//        ReconnectionAttempts = 3,
//        ReconnectionBaseDelay = TimeSpan.FromMilliseconds(500)
//    };
//    var webSocketConfiguration =
//    new Action<ClientWebSocketOptions>(options =>
//    {
//        options.KeepAliveInterval = TimeSpan.FromSeconds(10);
//    });
//    var gremlinClient = new GremlinClient(
//        gremlinServer,
//        new GraphSON2Reader(),
//        new GraphSON2Writer(),
//        "application/vnd.gremlin-v2.0+json",
//        connectionPoolSettings,
//        webSocketConfiguration);
//    return gremlinClient;
//});
builder.Services.AddControllers()
    .AddNewtonsoftJson(options =>
    {
        options.SerializerSettings.Converters.Add(new PartitionKeyConverter());

        // Add other Newtonsoft.Json settings here if needed
    });
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.OperationFilter<PermissionHeaderParameter>();
    c.OperationFilter<DataHeaderParameter>();
    c.OperationFilter<UserHeaderParameter>();
});/* c => {
    c.SwaggerDoc("v1", new OpenApiInfo 
        { Title = "Genogram API", 
          Description ="Web API to work with genogram graph database",
          
          Version = "v1" 
       });
    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = System.IO.Path.Combine(AppContext.BaseDirectory, xmlFile);
    c.IncludeXmlComments(xmlPath);

}).AddSwaggerGenNewtonsoftSupport();*/






//builder.Services.AddGremlinq(configuration =>
//{

//    var tokenManager = configuration.Services.BuildServiceProvider().GetService<TokenManager>();

//    configuration.UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>()
//     .Configure((config, configsection) =>
//     {
//         return config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
//                        , Database
//                        , Container)

//                        .AuthenticateBy(()=>tokenManager.GetToken())
//                        .WithPartitionKey(x => x.pk)
//                        .UseNewtonsoftJson();


//     });


//});
builder.Services.AddScoped<IGenogramDataStore, GenogramDataStore>();

var app = builder.Build();
app.UseMiddleware<UserContextMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();//c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "Genogram API v1"));
}
else
{
  
    app.UseExceptionHandler("/error");
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.UseRouting();

app.MapControllers();



app.Run();
