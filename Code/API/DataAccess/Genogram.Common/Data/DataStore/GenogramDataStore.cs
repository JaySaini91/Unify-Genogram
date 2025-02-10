
using Gremlin.Net.Driver;
using Genogram.Common.Models;
using ExRam.Gremlinq.Core;
using Genogram.Common.Data.Interfaces;




namespace Genogram.Common.Data.DataStore
{
    public class GenogramDataStore : IGenogramDataStore
    {
        private IGremlinQuerySource _g;


        #region cosmos Table Names"
        private const string personVTable = "Person";
        private const string carerVTable = "Carer";
        private const string householdVTable = "HouseHold";
        private const string serviceoutletVTable = "ServiceOutlet";

        private const string relationshipETable = "RelatesTo";
        private const string carerhouseholdETable = "CarerHouseHolds";
        private const string placementETable = "Placements";

        #endregion
        private readonly GremlinQuerySourceFactory GremlinQuerySourceFactory;

        private IGremlinQuerySource G => _g ??= GremlinQuerySourceFactory.Create();


        public GenogramDataStore(GremlinQuerySourceFactory gremlinQuerySourceFactory)
        {

            GremlinQuerySourceFactory = gremlinQuerySourceFactory;



        }
        /// <summary>
        /// Delete Vertex
        /// </summary>
        /// <param name="guid"></param>
        /// <returns></returns>
        public async Task<IEnumerable<object>> DeleteVertexes<T>(Guid[] guid) where T : Vertex
        {
            IEnumerable<object> result = await G.V()
                .OfType<Vertex>()
                .Where(x => guid.Contains(x.ID))
                .Drop();

            return result;
        }
        /// <summary>
        /// Delete Edges
        /// </summary>
        /// <param name="guid"></param>
        /// <returns></returns>
        public async Task<IEnumerable<object>> DeleteEdges<T>(Guid[] guid) where T : Edge
        {
            IEnumerable<object> result = await G.E()
                .OfType<Edge>()
                .Where(x => guid.Contains(x.ID))
                .Drop();

            return result;
        }

        


        

    }
}
