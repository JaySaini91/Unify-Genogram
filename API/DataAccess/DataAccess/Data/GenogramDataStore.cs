using DataAccess.Models;
using Gremlin.Net.Driver;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Collections.Immutable;
using System.Linq;
using System.Runtime.InteropServices;

namespace DataAccess.Data
{
    public class GenogramDataStore : IGenogramDataStore
    {
        private readonly GremlinClient gremlinClient;
       

        public GenogramDataStore(GremlinClient gremlinClient) 
        {
            this.gremlinClient = gremlinClient;
            

        }
        public async Task<string> GetAllPerson()
        {
            // Task<ResultSet<dynamic>> resultset = gremlinClient.SubmitAsync<dynamic>("g.V()");
            //   var result = resultset.Result;
            //List<dynamic> listresult = result.ToList<dynamic>();
            var resultset = await gremlinClient.SubmitAsync<dynamic>("g.V()");
            //var result = resultset.Result;
            // List<dynamic> listresult = result.ToList<dynamic>();
            string output = string.Empty;
            if (resultset.Count > 0)
            {
                Console.WriteLine("\tResult:");
                foreach (var result in resultset)
                {
                    // The vertex results are formed as Dictionaries with a nested dictionary for their properties
                     output = output + JsonConvert.SerializeObject(result);
                    Console.WriteLine($"\t{output}");
                }
                Console.WriteLine();
            }


            return output;
        }
    }
}
