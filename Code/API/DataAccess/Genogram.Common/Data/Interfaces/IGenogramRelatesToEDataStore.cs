using Genogram.Common.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Genogram.Common.Data.Interfaces
{
    public interface IGenogramRelatesToEDataStore
    {
        public Task<RelatesToE?> GetRelationshipByGUID(Guid FromGUID, Guid ToGUID);

        public Task<RelatesToE?> GetRelationshipByID(Guid ID);
        public Task<RelatesToE?> UpdateRelation(RelatesToE relationE);

        public Task<IEnumerable<object>> DeleteRelation(Guid relationid);

        public Task<RelatesToE?> CreateRelation(RelatesToE relationE);

        public Task<IEnumerable<object>> DeleteRelations(Guid[] guids);
    }
}
