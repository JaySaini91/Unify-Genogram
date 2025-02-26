using Genogram.Common.Models;

using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Newtonsoft.Json.Linq;
using System.Data.SqlClient;
using Genogram.Common.Options;
using Microsoft.Azure.Documents;
using Microsoft.Azure.Documents.Client;
using Microsoft.Azure.CosmosDB.BulkExecutor;

using Microsoft.Azure.CosmosDB.BulkExecutor.Graph;
using GenogramBulkImport.Extensions;
using Microsoft.Azure.CosmosDB.BulkExecutor.Graph.Element;
using System.Diagnostics;
using System.Threading.Tasks;
using Microsoft.Azure.CosmosDB.BulkExecutor.BulkImport;
using System.Data;
using GenogramBulkImport.Interface;
using GenogramBulkImport.Services;




namespace GenogramBulkImport
{
    public class DataSync 
    {
        private readonly ILogger<DataSync> _logger;
        private readonly IDataSyncService _dataSyncService;
        

        public DataSync(ILogger<DataSync> logger,
                        IDataSyncService dataSyncService        
                        )
        {
            _logger = logger;
            _dataSyncService = dataSyncService;
        
        }

        [Function(nameof(DataSync))]
        public async Task<IActionResult> Run([HttpTrigger(AuthorizationLevel.Function, "post")] HttpRequest req)
        {
            _logger.LogInformation("C# HTTP trigger function processed a request.");
            int pageNum = 0, pageSize = 0, totalRecords = 0;

            string requestBody = await new StreamReader(req.Body).ReadToEndAsync();
            var data = JObject.Parse(requestBody);
            var tableName = data["entityName"]?.ToString();
            bool activeStatus;

            if (!int.TryParse(data["pageNum"]?.ToString(), out pageNum) ||
                !int.TryParse(data["pageSize"]?.ToString(), out pageSize) ||
                !bool.TryParse(data["status"]?.ToString(), out activeStatus) || tableName == null)
            {
                return new BadRequestObjectResult("Please pass valid pageNum and pageSize in the request body");
            }
            _logger.LogInformation($"Processing batch number: {pageNum} with batch size: {pageSize}");

            try
            {

                List<IEntity> entities = await _dataSyncService.GetRecordsFromDatabase(pageNum, pageSize, tableName, activeStatus);
                totalRecords = await _dataSyncService.GetTotalRecordsCount(pageNum, pageSize, tableName, activeStatus);
                int TotalBatches = (int)Math.Round((double)totalRecords / pageSize);
                if (TotalBatches < 1) { TotalBatches = 1; }
                List<object> gremlinElements;
                switch (tableName)
                {
                    case "person":
                        gremlinElements = _dataSyncService.ConvertToGenogramEntities<PersonV>(entities);
                        break;
                    case "relationship":
                        gremlinElements = _dataSyncService.ConvertToGenogramEntities<RelatesToE>(entities);
                        break;
                    default:
                        throw new Exception("Invalid table name");
                }

                await _dataSyncService.BulkImportGraphElement(pageNum, tableName, activeStatus, entities,TotalBatches, gremlinElements);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while processing the batch.");
                return new StatusCodeResult(StatusCodes.Status500InternalServerError);
            }

            return new OkObjectResult("Batch Processed Successfully");
        }

       











    }
}
