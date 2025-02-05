using Genogram.Common.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.CosmosDB.BulkExecutor.BulkImport;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GenogramBulkImport.Interface
{
    public interface IDataSyncService
    {
        Task<List<IEntity>> GetRecordsFromDatabase(int pageNum, int pageSize, string tableName, bool activeStatus);
        Task<int> GetTotalRecordsCount(int pageNum, int pageSize, string tableName, bool activeStatus);

        void ProcessResponseAndGenerateLogs(List<IEntity> entities, string tableName, BulkImportResponse bulkImportResponse, int batchCount, int batchNumber, bool activeStatus);

        void WriteLogListToDatabase(List<BatchProcessLog> logList, string tableName, string Status);

        List<object> ConvertToGenogramEntities<T>(List<IEntity> entities) where T : class, IEntity;
        
        Task BulkImportGraphElement(int pageNum, string? tableName, bool activeStatus, List<IEntity> entities, int TotalBatches, List<object> gremlinElements);
    }

}
