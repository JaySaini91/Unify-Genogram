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




namespace GenogramBulkImport
{
    public class DataSync
    {
        private readonly ILogger<DataSync> _logger;
        private readonly OdsDBSettings _odsDBSettings;
        private readonly CosmosDBConfiguration _cosmosDBSettings;

        public DataSync(ILogger<DataSync> logger,
                        IOptions<OdsDBSettings> odsDBSettings,
                        IOptions<CosmosDBConfiguration> cosmosDBSettings
                        )
        {
            _logger = logger;
            _odsDBSettings = odsDBSettings.Value;
            _cosmosDBSettings = cosmosDBSettings.Value;
        }

        [Function("DataSync")]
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
                
                List<IEntity> entities = await GetRecordsFromDatabase(pageNum, pageSize, tableName, activeStatus );
                totalRecords = await GetTotalRecordsCount(pageNum, pageSize, tableName, activeStatus);
                int TotalBatches = (int)Math.Round((double)totalRecords / pageSize);
                List<object> gremlinElements;
                switch (tableName)
                {
                    case "person":
                        gremlinElements = ConvertToGenogramEntities<PersonV>(entities);
                        break;
                    case "relationship":
                        gremlinElements = ConvertToGenogramEntities<RelatesToE>(entities);
                        break;
                    default:
                        throw new Exception("Invalid table name");
                }

                using (DocumentClient documentClient = new DocumentClient(new Uri(_cosmosDBSettings.Endpoint), _cosmosDBSettings.PrimaryKey))
                {
                    var GenogramDatabase = documentClient.CreateDatabaseQuery().Where(d => d.Id == _cosmosDBSettings.DatabaseName).AsEnumerable().FirstOrDefault();
                    DocumentCollection? documentCollection = null;
                    if (GenogramDatabase != null)
                    {
                        documentCollection = documentClient.CreateDocumentCollectionQuery(GenogramDatabase.SelfLink).Where(c => c.Id == _cosmosDBSettings.ContainerName).AsEnumerable().FirstOrDefault();
                        // Set retry options high for initialization (default values).
                        documentClient.ConnectionPolicy.RetryOptions.MaxRetryWaitTimeInSeconds = 30;
                        documentClient.ConnectionPolicy.RetryOptions.MaxRetryAttemptsOnThrottledRequests = 9;

                        var _graphBulkExecutor = new GraphBulkExecutor(documentClient, documentCollection);
                        await _graphBulkExecutor.InitializeAsync();
                        var bulkImportResponse = await _graphBulkExecutor.BulkImportAsync(gremlinElements, true);
                        ProcessResponseAndGenerateLogs(entities, tableName, bulkImportResponse,TotalBatches,pageNum,activeStatus);
                        // Set retries to 0 to pass control to bulk executor.
                        documentClient.ConnectionPolicy.RetryOptions.MaxRetryWaitTimeInSeconds = 0;
                        documentClient.ConnectionPolicy.RetryOptions.MaxRetryAttemptsOnThrottledRequests = 0;
                    }
                    else
                    {
                        throw new Exception("Database not found");
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while processing the batch.");
                return new StatusCodeResult(StatusCodes.Status500InternalServerError);
            }

            return new OkObjectResult("Batch Processed Successfully");
        }

        private List<object> ConvertToGenogramEntities<T>(List<IEntity> entities) where T:class,IEntity
        {
            List<object> gremlinElements = new List<object>();
            foreach(var entity in entities)
            {
                if (entity is T specificEntity)
                {
                    switch (specificEntity)
                    {
                        case PersonV person:
                            {

                                GremlinVertex gremlinVertex = person.ToGremlinVertex();
                                gremlinElements.Add(gremlinVertex);

                                break;
                            }
                        case RelatesToE relationship:
                            {

                                GremlinEdge gremlinEdge = entity.ToGremlinEdge("PersonV", "PersonV");
                                gremlinElements.Add(gremlinEdge);
                                break;
                            }
                    }
                }
            }
           

            return gremlinElements;
        }

        private async Task<int> GetTotalRecordsCount(int pageNum, int pageSize, string? tableName, bool activeStatus)
        {
            List<IEntity> entities = new List<IEntity>();
            int totalRecords = 0;
            using (SqlConnection sqlConnection = new SqlConnection(_odsDBSettings.ConnectionString))
            {
                await sqlConnection.OpenAsync();
                using (SqlCommand sqlCommand = new SqlCommand("genogram.usp_genogrambulkimport_getRecords", sqlConnection))
                {
                    sqlCommand.CommandType = System.Data.CommandType.StoredProcedure;
                    sqlCommand.Parameters.AddWithValue("@pageNum", pageNum);
                    sqlCommand.Parameters.AddWithValue("@pageSize", pageSize);
                    sqlCommand.Parameters.AddWithValue("@entityName", tableName);
                    sqlCommand.Parameters.AddWithValue("@status", activeStatus);
                    System.Data.SqlClient.SqlParameter outputParam = new System.Data.SqlClient.SqlParameter("@TotalRecords", System.Data.SqlDbType.Int)
                    {
                        Direction = System.Data.ParameterDirection.Output
                    };
                    sqlCommand.Parameters.Add(outputParam);

                    // Execute the SQL command
                    await sqlCommand.ExecuteNonQueryAsync();

                    // Access the output parameter value
                    totalRecords = (int)outputParam.Value;
                }
            }
            return totalRecords;
        }
        private async Task<List<IEntity>> GetRecordsFromDatabase(int pageNum, int pageSize, string? tableName, bool activeStatus)
        {
            List<IEntity> entities = new List<IEntity>();
            using (SqlConnection sqlConnection = new SqlConnection(_odsDBSettings.ConnectionString))
            {
                await sqlConnection.OpenAsync();
                using (SqlCommand sqlCommand = new SqlCommand("genogram.usp_genogrambulkimport_getRecords", sqlConnection))
                {
                    sqlCommand.CommandType = System.Data.CommandType.StoredProcedure;
                    sqlCommand.Parameters.AddWithValue("@pageNum", pageNum);
                    sqlCommand.Parameters.AddWithValue("@pageSize", pageSize);
                    sqlCommand.Parameters.AddWithValue("@entityName", tableName);
                    sqlCommand.Parameters.AddWithValue("@status", activeStatus);
                    System.Data.SqlClient.SqlParameter outputParam = new System.Data.SqlClient.SqlParameter("@TotalRecords", System.Data.SqlDbType.Int)
                    {
                        Direction = System.Data.ParameterDirection.Output
                    };
                    sqlCommand.Parameters.Add(outputParam);


                    using (SqlDataReader reader = await sqlCommand.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            string jsonString = reader["json_column"].ToString();
                            if (!string.IsNullOrEmpty(jsonString))
                            {
                                switch (tableName)
                                {
                                    case "person":
                                        {
                                            var person = Newtonsoft.Json.JsonConvert.DeserializeObject<PersonV>(jsonString);
                                            if (person != null)
                                            {
                                                entities.Add(person);
                                            }
                                            break;
                                        }
                                    case "relationship":
                                        {
                                            var relatesTo = Newtonsoft.Json.JsonConvert.DeserializeObject<RelatesToE>(jsonString);
                                            if (relatesTo != null)
                                            {
                                                entities.Add(relatesTo);
                                            }
                                            break;
                                        }
                                }
                            }
                        }
                    }
                }
            }
            return entities;
        }

       

        private  void ProcessResponseAndGenerateLogs(List<IEntity> entities, string tableName, BulkImportResponse bulkImportResponse, int batchCount, int batchNumber, bool activeStatus)
        {
            TimeZoneInfo brisbaneTimeZone = TimeZoneInfo.FindSystemTimeZoneById("E. Australia Standard Time");
            List<BatchProcessLog> logList = new List<BatchProcessLog>();
            string status = activeStatus ? "active" : "inactive";
            if (bulkImportResponse != null && entities != null && !string.IsNullOrEmpty(tableName))
            {
                foreach (var failure in bulkImportResponse.FailedImports)
                {
                    if (failure != null)
                    {
                        foreach (var failedEntityObj in failure.DocumentsFailedToImport)
                        {
                            var failedEntity = failedEntityObj as IEntity;
                            if (failedEntity != null)
                            {
                                var entity = entities.FirstOrDefault(e => e.ID == failedEntity.ID);
                                if (entity != null)
                                {
                                    var log = new BatchProcessLog();
                                    log.Id = failedEntity.ID;
                                    log.StatusCode = failure.BulkImportFailureException.HResult;
                                    log.ResponseText = failure.BulkImportFailureException.Message;
                                    log.RunDtm = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone);
                                    log.LoadName = $"GenogramBulkImport_{tableName}_{status}_{log.RunDtm}";
                                    log.TableName = $"genogram_{tableName}_{status}";
                                    log.BatchNumber = batchNumber;
                                    log.BatchRunDateTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone);
                                    log.TotalBatchCount = batchCount;
                                    logList.Add(log);

                                }
                            }
                        }
                    }
                }
                var successfulEntities = entities.Where(e => !logList.Any(log => log.Id == e.ID)).ToList();
                foreach (var entity in successfulEntities)
                {
                    var log = new BatchProcessLog();
                    log.Id = entity.ID;
                    log.StatusCode = 200;
                    log.ResponseText = "Success";
                    log.RunDtm = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone);
                    log.LoadName = $"GenogramBulkImport_{tableName}_{status}_{log.RunDtm}";
                    log.TableName = $"genogram_{tableName}_{status}";
                    log.BatchNumber = batchNumber;
                    log.BatchRunDateTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone);
                    log.TotalBatchCount = batchCount;
                    logList.Add(log);
                }
                if (logList.Count > 0)
                {
                    WriteLogListToDatabase(logList);
                }
            }
        }

        private void WriteLogListToDatabase(List<BatchProcessLog> logList)
        {
            using (SqlConnection sqlConnection = new SqlConnection(_odsDBSettings.ConnectionString))
            {
                sqlConnection.Open();
                using (SqlBulkCopy sqlBulkCopy = new SqlBulkCopy(sqlConnection))
                {
                    sqlBulkCopy.DestinationTableName = "stg.genogram_batch_process_log";

                    // Map the DataTable columns to the database table columns
                    sqlBulkCopy.ColumnMappings.Add("Id", "id");
                    sqlBulkCopy.ColumnMappings.Add("StatusCode", "status_code");
                    sqlBulkCopy.ColumnMappings.Add("ResponseText", "response_text");
                    sqlBulkCopy.ColumnMappings.Add("RunDtm", "runDtm");
                    sqlBulkCopy.ColumnMappings.Add("LoadName", "LoadName");
                    sqlBulkCopy.ColumnMappings.Add("TableName", "TableName");
                    sqlBulkCopy.ColumnMappings.Add("TotalBatchCount", "TotalBatchSize");
                    sqlBulkCopy.ColumnMappings.Add("BatchNumber", "BatchNumber");
                    sqlBulkCopy.ColumnMappings.Add("BatchRunDateTime", "BatchRunDateTime");

                    // Create a DataTable from the logList
                    DataTable logTable = new DataTable();
                    logTable.Columns.Add("Id", typeof(string));
                    logTable.Columns.Add("StatusCode", typeof(int));
                    logTable.Columns.Add("ResponseText", typeof(string));
                    logTable.Columns.Add("RunDtm", typeof(DateTime));
                    logTable.Columns.Add("LoadName", typeof(string));
                    logTable.Columns.Add("TableName", typeof(string));
                    logTable.Columns.Add("TotalBatchCount", typeof(int));
                    logTable.Columns.Add("BatchNumber", typeof(int));
                    logTable.Columns.Add("BatchRunDateTime", typeof(DateTime));

                    foreach (var log in logList)
                    {
                        logTable.Rows.Add(log.Id, log.StatusCode, log.ResponseText, log.RunDtm, log.LoadName, log.TableName, log.TotalBatchCount, log.BatchNumber, log.BatchRunDateTime);
                    }

                    // Write the DataTable to the database
                    sqlBulkCopy.WriteToServer(logTable);
                }
            }
        }

        //private List<T> ConvertToEntities<T>(List<IEntity> entities) where T : class,IEntity
        //{
        //    List<T> specificEntities = new List<T>();
        //    foreach (var entity in entities)
        //    {
        //        if (entity is T specificEntity)
        //        {
        //            specificEntities.Add(specificEntity);
        //        }
        //    }
        //    return specificEntities;
        //}
    }
}
