using Genogram.Common.Models;
using Genogram.Common.Options;
using GenogramBulkImport;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using Newtonsoft.Json.Linq;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Xunit;
namespace GenogramBulkImport.Tests
{
    public class DataSyncTests
    {
        private readonly Mock<ILogger<DataSync>> _loggerMock;
        private readonly Mock<IOptions<OdsDBSettings>> _odsDBSettingsMock;
        private readonly Mock<IOptions<CosmosDBConfiguration>> _cosmosDBConfigurationMock;
        private readonly OdsDBSettings _odsDBSettings;
        private readonly CosmosDBConfiguration _cosmosDBConfiguration;


        public DataSyncTests()
        {
            _loggerMock = new Mock<ILogger<DataSync>>();
            _odsDBSettingsMock = new Mock<IOptions<OdsDBSettings>>();
            _cosmosDBConfigurationMock = new Mock<IOptions<CosmosDBConfiguration>>();
            _odsDBSettings = new OdsDBSettings
            {
                ConnectionString = "Server=tcp:edpdevdatawarehouse.database.windows.net,1433;Initial Catalog=unify-pi-ods-dev17-sqldb;Persist Security Info=False;User ID=csyweipdatawarehouseadmin;Password=dw_CSYW$123456-elasticpool;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
            };
            _cosmosDBConfiguration = new CosmosDBConfiguration
            {
                Host = "eip-dev-cosmos-graph-ac.gremlin.cosmos.azure.com",
                PrimaryKey = "9SAFL6tYIfDeE7w4CLoOOMVXp1TVOoWv72IfwOLkFuUarZpAwlzkDOA7qH14kT1P7dH9sHH9XuDUACDbmxWWiQ==",
                DatabaseName = "eip-dev-genogram-db",
                ContainerName = "genogram-dev17"
            };
            _odsDBSettingsMock.Setup(x => x.Value).Returns(_odsDBSettings);
            _cosmosDBConfigurationMock.Setup(x => x.Value).Returns(_cosmosDBConfiguration);
        }
        [Fact]
        public async Task Run_ShouldReturnOkResult_WhenDataIsProcessedSuccessfully()
        {
            // Arrange
            var dataSync = new DataSync(_loggerMock.Object, _odsDBSettingsMock.Object, _cosmosDBConfigurationMock.Object);

            var requestBody = new JObject
            {
                { "entityName", "person" },
                { "pageNum", 1 },
                { "pageSize", 1 },
                { "status", true }
            }.ToString();

            var httpRequestMock = new Mock<HttpRequest>();
            httpRequestMock.Setup(x => x.Body).Returns(new MemoryStream(Encoding.UTF8.GetBytes(requestBody)));

            // Act
            var result = await dataSync.Run(httpRequestMock.Object);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            Assert.Equal("Welcome to Azure Functions!", okResult.Value);

            // Additional assertions to check the conversion of JSON string to PersonV
            var entities = await dataSync.GetRecordsFromDatabase(1, 1, "person", true);
            Assert.NotNull(entities);
            Assert.Single(entities);
            var person = entities[0] as PersonV;
            Assert.NotNull(person);
            Assert.Equal(1, person.ID);
            Assert.Equal("John Doe", person.Name);
        }
    }
    //[Fact]
    //public async Task Run_ShouldReturnOkResult_WhenDataIsProcessedSuccessfully()
    //{
    //    // Arrange


    //    var dataSyncMock = new Mock<DataSync>(_loggerMock.Object, _odsDBSettingsMock.Object, _cosmosDBConfigurationMock.Object);
    //    dataSyncMock.CallBase = true;

    //    var entities = new List<IEntity>
    //    {
    //        new PersonV { ID = 1, Name = "John Doe" },

    //    };

    //   dataSyncMock.Setup(x =>
    //    {
    //        return x.GetRecordsFromDatabase(It.IsAny<int>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<bool>());
    //    })
    //                .ReturnsAsync(entities);

    //    var requestBody = new JObject
    //    {
    //        { "entityName", "person" },
    //        { "pageNum", 1 },
    //        { "pageSize", 1},
    //        { "status", true }
    //    }.ToString();

    //    var httpRequestMock = new Mock<HttpRequest>();
    //    httpRequestMock.Setup(x => x.Body).Returns(new MemoryStream(System.Text.Encoding.UTF8.GetBytes(requestBody)));

    //    // Act
    //    var result = await dataSyncMock.Object.Run(httpRequestMock.Object);

    //    // Assert
    //    var okResult = Assert.IsType<OkObjectResult>(result);
    //    Assert.Equal("Welcome to Azure Functions!", okResult.Value);
    //}
    [Fact]
        public void Run_ReturnsOk_WhenValidInput()
        {
            var dataSync = new DataSync(_loggerMock.Object,_odsDBSettingsMock.Object,_cosmosDBConfigurationMock.Object);
            var context = new DefaultHttpContext();
            var request = context.Request;
            request.Body = new MemoryStream(Encoding.UTF8.GetBytes("{\"entityName\":\"person\",\"pageNum\":\"1\",\"pageSize\":\"1\",\"status\":\"true\"}"));
            var result = dataSync.Run(request); 
        }
    }
}