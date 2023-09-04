using Gremlin.Net.Driver;
using Microsoft.AspNetCore.Mvc;
using static DataAccess.Models.Records;

namespace DataAccess.Data
{
    public interface IGenogramDataStore
    {
        public Task<string> GetAllPerson();
    }
}
