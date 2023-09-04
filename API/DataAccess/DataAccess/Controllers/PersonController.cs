using Microsoft.AspNetCore.Mvc;
using DataAccess.Models;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using static DataAccess.Models.Records;
using DataAccess.Data;
using System.Net.Mime;
using Gremlin.Net.Driver;

namespace DataAccess.Controllers
{
    [ApiController]
    [Route("api/Genogram/Person")]
    [Produces(MediaTypeNames.Application.Json)]
    [Consumes(MediaTypeNames.Application.Json)]
    public class PersonController : ControllerBase
    {
        private readonly IGenogramDataStore _genogramData;
        public PersonController(IGenogramDataStore genogramData)
        {
            this._genogramData = genogramData;
        }
        /// <summary>
        /// returns a list of person vertices
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<string>> GetPerson()
        {
            var persons = await _genogramData.GetAllPerson();
             
            return Ok(persons);

        }
       
        

       
    }
}