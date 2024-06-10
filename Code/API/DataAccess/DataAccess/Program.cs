using Gremlin.Net.Driver;
using Gremlin.Net.Structure.IO.GraphSON;
using System.Net.WebSockets;
using DataAccess.Data;
using Microsoft.OpenApi.Models;
using System.Reflection;
using ExRam.Gremlinq.Core;
using DataAccess.Miscellaneous.Interfaces;
using DataAccess.Miscellaneous;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Providers.CosmosDb.AspNet;
using static System.Collections.Specialized.BitVector32;
using ExRam.Gremlinq.Support.NewtonsoftJson;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddConsole();

var serviceProvider = builder.Services.BuildServiceProvider();
var configuration = serviceProvider.GetService<IConfiguration>();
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

builder.Services.AddGremlinq(configuration => configuration.UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>()
                                                    .Configure((config,configsection) => config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
                                                                , Database
                                                                , Container)
                                                                .AuthenticateBy(PrimaryKey)
                                                                .WithPartitionKey(x => x.pk)
                                                                .UseNewtonsoftJson()
                                                                ));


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
builder.Services.AddControllers().AddNewtonsoftJson();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();/* c => {
    c.SwaggerDoc("v1", new OpenApiInfo 
        { Title = "Genogram API", 
          Description ="Web API to work with genogram graph database",
          
          Version = "v1" 
       });
    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = System.IO.Path.Combine(AppContext.BaseDirectory, xmlFile);
    c.IncludeXmlComments(xmlPath);

}).AddSwaggerGenNewtonsoftSupport();*/

builder.Services.AddScoped<IGenogramDataStore, GenogramDataStore>();

builder.Services.AddScoped<IMapper, Mapper>();



var app = builder.Build();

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
