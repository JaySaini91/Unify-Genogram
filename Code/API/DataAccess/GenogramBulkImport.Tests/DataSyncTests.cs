using Genogram.Common.Models;
using Genogram.Common.Options;
using GenogramBulkImport;
using GenogramBulkImport.Interface;
using GenogramBulkImport.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Documents.SystemFunctions;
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
        private readonly Mock<ILogger<DataSync>> _loggerDataSyncMock;
        private readonly Mock<ILogger<DataSyncService>> _loggerDataSyncServiceMock;
        private readonly Mock<IOptions<OdsDBSettings>> _odsDBSettingsMock;
        private readonly Mock<IOptions<CosmosDBConfiguration>> _cosmosDBSettingsMock;
        private readonly Mock<IDataSyncService> _dataSyncServiceMock;
        private readonly OdsDBSettings _odsDBSettings;
        private readonly CosmosDBConfiguration _cosmosDBSettings;
        
        

        public DataSyncTests()
        {
            _loggerDataSyncMock = new Mock<ILogger<DataSync>>();
            _loggerDataSyncServiceMock = new Mock<ILogger<DataSyncService>>();
            _odsDBSettingsMock = new Mock<IOptions<OdsDBSettings>>();
            _cosmosDBSettingsMock = new Mock<IOptions<CosmosDBConfiguration>>();
           

            _odsDBSettings = new OdsDBSettings
            {
                ConnectionString = "Server=tcp:edpdevdatawarehouse.database.windows.net,1433;Initial Catalog=unify-pi-ods-dev17-sqldb;Persist Security Info=False;User ID=csyweipdatawarehouseadmin;Password=dw_CSYW$123456-elasticpool;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
            };
            _cosmosDBSettings = new CosmosDBConfiguration
            {
                Host = "eip-dev-cosmos-graph-ac.gremlin.cosmos.azure.com",
                PrimaryKey = "9SAFL6tYIfDeE7w4CLoOOMVXp1TVOoWv72IfwOLkFuUarZpAwlzkDOA7qH14kT1P7dH9sHH9XuDUACDbmxWWiQ==",
                DatabaseName = "eip-dev-genogram-db",
                ContainerName = "genogram-dev17"
            };
            _odsDBSettingsMock.Setup(x => x.Value).Returns(_odsDBSettings);
            _cosmosDBSettingsMock.Setup(x => x.Value).Returns(_cosmosDBSettings);
            
            
        }

        [Fact]
        public async Task Run_ReturnsBadRequest_WhenInvalidRequest()
        {
            // Arrange
            var context = new DefaultHttpContext();
            var request = context.Request;
            request.Body = new MemoryStream(Encoding.UTF8.GetBytes("{\"entityName\":\"person\",\"pageNum\":\"invalid\",\"pageSize\":\"10\",\"status\":\"true\"}"));
            var _dataSyncServiceMock = new Mock<IDataSyncService>();
            var _dataSync = new DataSync(_loggerDataSyncMock.Object, _dataSyncServiceMock.Object);
            // Act
            var result = await _dataSync.Run(request) as BadRequestObjectResult;

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Please pass valid pageNum and pageSize in the request body", result.Value);
        }

        [Fact]
        public async Task Run_ReturnsOk_WhenValidRequest()
        {
            // Arrange
            var context = new DefaultHttpContext();
            var request = context.Request;
            request.Body = new MemoryStream(Encoding.UTF8.GetBytes("{\"entityName\":\"person\",\"pageNum\":\"1\",\"pageSize\":\"10\",\"status\":\"true\"}"));

            // Mock the GetRecordsFromDatabase and GetTotalRecordsCount methods
            var entities = new List<IEntity> { new PersonV { ID = Guid.NewGuid(), Name = "John Doe" } };

            var _dataSyncServiceMock = new Mock<IDataSyncService>();
            _dataSyncServiceMock.Setup(x => x.GetRecordsFromDatabase(It.IsAny<int>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<bool>())).ReturnsAsync(entities);
            _dataSyncServiceMock.Setup(x => x.GetTotalRecordsCount(It.IsAny<int>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<bool>())).ReturnsAsync(10);
            _dataSyncServiceMock.Setup(x => x.ConvertToGenogramEntities<PersonV>(It.IsAny<List<IEntity>>())).Returns(new List<object> { new PersonV { ID = Guid.NewGuid(), Name = "John Doe" } });


            var datasync = new DataSync(_loggerDataSyncMock.Object, _dataSyncServiceMock.Object);
            // Act
            var result = await datasync.Run(request) as OkObjectResult;

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Batch Processed Successfully", result.Value);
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
  
    
}