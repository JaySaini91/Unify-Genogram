using System;
using System.Collections.Generic;
using Microsoft.Data;
using Microsoft.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Genogram.Common.Models;
using Genogram.Common.Options;
using GenogramBulkImport.Extensions;
using GenogramBulkImport.Interface;
using GenogramBulkImport.Services;
using Microsoft.Azure.CosmosDB.BulkExecutor.BulkImport;
using Microsoft.Azure.CosmosDB.BulkExecutor.Graph;
using Microsoft.Azure.CosmosDB.BulkExecutor.Graph.Element;
using Microsoft.Azure.Documents.Client;
using Microsoft.Azure.Documents;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Gremlin.Net;
using Gremlin.Net.Driver;
using Gremlin.Net.Driver.Exceptions;
using Gremlin.Net.Structure.IO.GraphSON;
using Microsoft.Extensions.Hosting;
using System.Net.WebSockets;
using Grpc.Core;
using System.Diagnostics;
using Genogram.Common.Data.Interfaces;
using System.Data;


namespace GenogramBulkImport.Services
{
    public class DataSyncService : IDataSyncService       
    {

        private readonly ILogger<DataSyncService> _logger;
        private readonly OdsDBSettings _odsDBSettings;
        private readonly CosmosDBConfiguration _cosmosDBSettings;
        private readonly IGenogramDataStore _genogramData;
        private ILogger<DataSyncService> object1;
        private IOptions<OdsDBSettings> object2;
        private IOptions<CosmosDBConfiguration> object3;

        public DataSyncService(ILogger<DataSyncService> logger,
                        IOptions<OdsDBSettings> odsDBSettings ,
                        IOptions<CosmosDBConfiguration> cosmosDBSettings,
                        IGenogramDataStore genogramData
                        )
        {
            _logger = logger;
            _odsDBSettings = odsDBSettings.Value;
            _cosmosDBSettings = cosmosDBSettings.Value;
            _genogramData = genogramData;

        }

        public DataSyncService(ILogger<DataSyncService> object1, IOptions<OdsDBSettings> object2, IOptions<CosmosDBConfiguration> object3)
        {
            this.object1 = object1;
            this.object2 = object2;
            this.object3 = object3;
        }

        public async Task<int> GetTotalRecordsCount(int pageNum, int pageSize, string? tableName, bool activeStatus)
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
                    Microsoft.Data.SqlClient.SqlParameter outputParam = new Microsoft.Data.SqlClient.SqlParameter("@TotalRecords", System.Data.SqlDbType.Int)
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
        public async Task<List<IEntity>> GetRecordsFromDatabase(int pageNum, int pageSize, string? tableName, bool activeStatus)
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
                    Microsoft.Data.SqlClient.SqlParameter outputParam = new Microsoft.Data.SqlClient.SqlParameter("@TotalRecords", System.Data.SqlDbType.Int)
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


        public void ProcessResponseAndGenerateLogs(List<IEntity> entities, string tableName, BulkImportResponse bulkImportResponse, int batchCount, int batchNumber, bool activeStatus)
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
                    WriteLogListToDatabase(logList,tableName,status);
                }
            }
        }

     

        public void WriteLogListToDatabase(List<BatchProcessLog> logList,string tableName,string Status)
        {
            using (SqlConnection sqlConnection = new SqlConnection(_odsDBSettings.ConnectionString))
            {
                sqlConnection.Open();
                using (SqlBulkCopy sqlBulkCopy = new SqlBulkCopy(sqlConnection))
                {
                    sqlBulkCopy.DestinationTableName = "genogram.genogram_"+tableName+"_"+Status+"_log";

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


        public List<object> ConvertToGenogramEntities<T>(List<IEntity> entities) where T : class, IEntity
        {
            List<object> gremlinElements = new List<object>();
            foreach (var entity in entities)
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

        public async Task BulkImportGraphElement(int pageNum, string? tableName, bool activeStatus, List<IEntity> entities, int TotalBatches, List<object> gremlinElements)
        {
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
                    if (activeStatus)
                    {
                        var bulkImportResponse = await _graphBulkExecutor.BulkImportAsync(gremlinElements, true);
                        ProcessResponseAndGenerateLogs(entities, tableName, bulkImportResponse, TotalBatches, pageNum, activeStatus);
                    }
                    else
                        await BulkDelete(pageNum, tableName, activeStatus, entities, TotalBatches, gremlinElements);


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

        public async Task BulkDelete(int pageNum, string? tableName, bool activeStatus, List<IEntity> entities, int TotalBatches, List<object> gremlinElements)
        {
            string? gremlinQuery = null;
            string? gremlinQueryDrop = null;
            var gremlinServer = new GremlinServer(hostname: _cosmosDBSettings.Host,
                                port: 443,
                                enableSsl: true,
                                username: $"/dbs/{_cosmosDBSettings.DatabaseName}/colls/{_cosmosDBSettings.ContainerName}",
                                password: _cosmosDBSettings.PrimaryKey);
          
            ConnectionPoolSettings connectionPoolSettings = new ConnectionPoolSettings()
            {
                MaxInProcessPerConnection = 10,
                PoolSize = 30,
                ReconnectionAttempts = 3,
                ReconnectionBaseDelay = TimeSpan.FromMilliseconds(500)
            };
            var webSocketConfiguration =
            new Action<ClientWebSocketOptions>(options =>
            {
                options.KeepAliveInterval = TimeSpan.FromSeconds(300);
            });
            var gremlinClient = new GremlinClient(
                gremlinServer,
                new GraphSON2Reader(),
                new GraphSON2Writer(),
                "application/vnd.gremlin-v2.0+json",
                connectionPoolSettings,
                webSocketConfiguration);

            if (!activeStatus)
            {

                switch (tableName)
                {
                    case "person":
                        gremlinQuery = $"g.V({string.Join(",", entities.Select(s => $"'{s.ID}'"))})";
                        gremlinQueryDrop = $"g.V({string.Join(",", entities.Select(s => $"'{s.ID}'"))}).drop()";
                        break;
                    case "relationship":
                        gremlinQuery = $"g.e({string.Join(",", entities.Select(s => $"'{s.ID}'"))})";
                        gremlinQueryDrop = $"g.e({string.Join(",", entities.Select(s => $"'{s.ID}'"))}).drop()";
                        break;
                }
                List<BatchProcessLog> logList = new List<BatchProcessLog>();
                TimeZoneInfo brisbaneTimeZone = TimeZoneInfo.FindSystemTimeZoneById("E. Australia Standard Time");
                string status = activeStatus ? "active" : "inactive";
                try
                {                

                    if (gremlinQuery != null && gremlinQueryDrop != null)
                    {
                        
                        var resultSet = await gremlinClient.SubmitAsync<dynamic>(gremlinQuery);
                        if (resultSet.Count > 0)
                        {
                            resultSet = await gremlinClient.SubmitAsync<dynamic>(gremlinQueryDrop);
                            if (resultSet.Count == 0)
                            {
                                foreach (var entity in entities)
                                {
                                    var log = new BatchProcessLog
                                    {
                                        Id = entity.ID,
                                        StatusCode = 200,
                                        ResponseText = "Deleted",
                                        RunDtm = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                                        LoadName = $"GenogramBulkImport_{tableName}_{status}_{DateTime.UtcNow}",
                                        TableName = $"genogram_{tableName}_{status}",
                                        BatchNumber = pageNum,
                                        BatchRunDateTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                                        TotalBatchCount = TotalBatches
                                    };
                                    logList.Add(log);
                                }
                            }
                        }
                        else
                        {
                            foreach (var entity in entities)
                            {
                                var log = new BatchProcessLog
                                {
                                    Id = entity.ID,
                                    StatusCode = 200,
                                    ResponseText = "Entities don't exist",
                                    RunDtm = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                                    LoadName = $"GenogramBulkImport_{tableName}_{status}_{DateTime.UtcNow}",
                                    TableName = $"genogram_{tableName}_{status}",
                                    BatchNumber = pageNum,
                                    BatchRunDateTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                                    TotalBatchCount = TotalBatches
                                };
                                logList.Add(log);
                            }
                        }
                    }
                }
                catch(ResponseException e)
                {
                    foreach (var entity in entities)
                    {
                        var log = new BatchProcessLog
                        {
                            Id = entity.ID,
                            StatusCode = e.StatusCode.GetHashCode(),
                            ResponseText = e.Message,
                            RunDtm = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                            LoadName = $"GenogramBulkImport_{tableName}_{status}_{DateTime.UtcNow}",
                            TableName = $"genogram_{tableName}_{status}",
                            BatchNumber = pageNum,
                            BatchRunDateTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brisbaneTimeZone),
                            TotalBatchCount = TotalBatches
                        };
                        logList.Add(log);
                    }

                }
                if (logList.Count > 0)
                {
                    WriteLogListToDatabase(logList, tableName, status);
                }

            }                        
           
        }
    }
}
