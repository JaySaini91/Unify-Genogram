using Genogram.Common.Models;
using Genogram.Common.Options;
using GenogramBulkImport.Services;
using Microsoft.Azure.CosmosDB.BulkExecutor.BulkImport;
using Microsoft.Azure.CosmosDB.BulkExecutor;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using GenogramBulkImport.Interface;
using Genogram.Common.Data.Interfaces;

namespace GenogramBulkImport.Tests
{
    public class DataSyncServiceTests
    {
        private readonly Mock<ILogger<DataSyncService>> _loggerMock;
        private readonly Mock<IOptions<OdsDBSettings>> _odsDBSettingsMock;
        private readonly Mock<IOptions<CosmosDBConfiguration>> _cosmosDBSettingsMock;
        private readonly OdsDBSettings _odsDBSettings;
        private readonly DataSyncService _dataSyncService;
        private readonly Mock<IGenogramDataStore> _genogramDataMock;

        public DataSyncServiceTests()
        {
            _loggerMock = new Mock<ILogger<DataSyncService>>();
            _odsDBSettingsMock = new Mock<IOptions<OdsDBSettings>>();
            _cosmosDBSettingsMock = new Mock<IOptions<CosmosDBConfiguration>>();
            _genogramDataMock = new Mock<IGenogramDataStore>();

            _odsDBSettings = new OdsDBSettings
            {
                ConnectionString = "Server=tcp:edpdevdatawarehouse.database.windows.net,1433;Initial Catalog=unify-pi-ods-dev17-sqldb;Persist Security Info=False;User ID=csyweipdatawarehouseadmin;Password=dw_CSYW$123456-elasticpool;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
            };
            _odsDBSettingsMock.Setup(x => x.Value).Returns(_odsDBSettings);

            _dataSyncService = new DataSyncService(_loggerMock.Object, _odsDBSettingsMock.Object, _cosmosDBSettingsMock.Object, _genogramDataMock.Object);
        }


        [Fact]
        public async Task GetRecordsFromDatabase_ReturnsRecords()
        {
            // Arrange
            int pageNum = 1;
            int pageSize = 10;
            string tableName = "person";
            bool activeStatus = true;

            // Act
            var result = await _dataSyncService.GetRecordsFromDatabase(pageNum, pageSize, tableName, activeStatus);

            // Assert
            Assert.NotNull(result);
            Assert.IsType<List<IEntity>>(result);
        }

        [Fact]
        public async Task GetTotalRecordsCount_ReturnsCount()
        {
            // Arrange
            int pageNum = 1;
            int pageSize = 10;
            string tableName = "person";
            bool activeStatus = true;

            // Act
            var result = await _dataSyncService.GetTotalRecordsCount(pageNum, pageSize, tableName, activeStatus);

            // Assert
            Assert.True(result >= 0);
        }


        
        [Fact]
        public void ConvertToGenogramEntities_ShouldConvertEntitiesToGenogramPersonElements()
        {
            // Arrange
            List<IEntity> entities = new List<IEntity>
            {
                new PersonV { ID = new Guid(), Name = "John Doe" },
                new PersonV { ID = new Guid(), Name = "Bright Joe"}
            };

            IDataSyncService dataSyncService = new DataSyncService(_loggerMock.Object, _odsDBSettingsMock.Object, _cosmosDBSettingsMock.Object);

            // Act
            List<object> gremlinElements = dataSyncService.ConvertToGenogramEntities<PersonV>(entities);

            // Assert
            Assert.Equal(2, gremlinElements.Count);
        }

    } 
}
