using Genogram.Common.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Genogram.Common.Data.Interfaces
{
    public interface IGenogramPersonVDataStore 
    {
        public Task<dynamic> GetHierarchy(string personid);
        public Task<IEnumerable<PersonV>> GetPersonById(string personid);

        public Task<PersonV?> GetPersonByGUID(Guid GUID);

        public Task<PersonV?> UpdatePerson(PersonV personV);

        public Task<IEnumerable<object>> DeletePerson(Guid personid);

        public Task<IEnumerable<PersonV>> CreatePerson(PersonV personV);

        public Task<IEnumerable<object>> DeletePersons(Guid[] guids);

    }
}
