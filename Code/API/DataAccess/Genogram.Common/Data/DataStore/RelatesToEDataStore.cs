using ExRam.Gremlinq.Core;
using Genogram.Common.Data.Interfaces;
using Genogram.Common.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Genogram.Common.Data.DataStore
{
    public class RelatesToEDataStore : GenogramDataStore,IGenogramRelatesToEDataStore
    {
        private IGremlinQuerySource? _g;




        private readonly GremlinQuerySourceFactory GremlinQuerySourceFactory;

        private IGremlinQuerySource G => _g ??= GremlinQuerySourceFactory.Create();


        public RelatesToEDataStore(GremlinQuerySourceFactory gremlinQuerySourceFactory) : base(gremlinQuerySourceFactory)
        {
            GremlinQuerySourceFactory = gremlinQuerySourceFactory;
        }
        #region "RelationshipE"

        public async Task<RelatesToE?> GetRelationshipByGUID(Guid FromGUID, Guid ToGUID)
        {
            //ResultSet<Dictionary<string, object>> resultset = 
            //await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript:
            //$"g.E().hasLabel('{relationshipETable}')" +
            //$".where(" +
            //$"inV().has('id','{FromGUID}')  " +
            //$".and()" +
            //$".outV().has('id','{ToGUID}') )");
            RelatesToE? result = null;
            try
            {

                result = (RelatesToE?)await G.V<PersonV?>(ToGUID)
                                            .OutE()
                                            .Where(__ => __
                                                .InV<PersonV?>()
                                                .Where(__ => __.ID.Equals(FromGUID))

                                               )
                                            .SingleOrDefaultAsync();
            }
            catch (Exception ex)
            {
                result = null;
            }
            if (result != null)
            {
                PersonV? personFrom = await G.E<RelatesToE>()
                               .Where(y => y.ID.Equals(result.ID)).InV<PersonV>().SingleOrDefaultAsync();
                PersonV? personTo = await G.E<RelatesToE>()
                              .Where(y => y.ID.Equals(result.ID)).OutV<PersonV>().SingleOrDefaultAsync();
                if (personFrom != null && personTo != null)
                {
                    result.FromId = personFrom.ID;
                    result.ToId = personTo.ID;

                }


            }



            return result;



        }

        public async Task<RelatesToE?> GetRelationshipByID(Guid _id)
        {



            RelatesToE? result = await G.E()
                               .OfType<RelatesToE>()
                               .Where(x => x.ID.Equals(_id))
                              .FirstOrDefaultAsync();
            if (result != null)
            {
                PersonV? personFrom = await G.E<RelatesToE>()
                               .Where(y => y.ID.Equals(_id)).InV<PersonV>().SingleOrDefaultAsync();
                PersonV? personTo = await G.E<RelatesToE>()
                              .Where(y => y.ID.Equals(_id)).OutV<PersonV>().SingleOrDefaultAsync();
                if (personFrom != null && personTo != null)
                {
                    result.FromId = personFrom.ID;
                    result.ToId = personTo.ID;

                }


            }

            return result;
        }

        public async Task<RelatesToE?> CreateRelation(RelatesToE relationE)
        {


            var resultObj = await G.E(relationE.ID).Drop();

            RelatesToE? result = await G.V<PersonV>(relationE.ToId)
                            .AddE(relationE)
                               .To(__ => __.V<PersonV>(relationE.FromId))
                            .Property("RelationshipType", relationE.RelationshipType)
                            .Property("EcoMapLevel", relationE.EcoMapLevel)
                            .Property("FromId", relationE.FromId)
                            .Property("ToId", relationE.ToId)

                            .FirstAsync();

            if (result != null)
            {
                PersonV? personFrom = await G.E<RelatesToE>()
                               .Where(y => y.ID.Equals(result.ID)).InV<PersonV>().SingleOrDefaultAsync();
                PersonV? personTo = await G.E<RelatesToE>()
                              .Where(y => y.ID.Equals(result.ID)).OutV<PersonV>().SingleOrDefaultAsync();
                if (personFrom != null && personTo != null)
                {
                    result.FromId = personFrom.ID;
                    result.ToId = personTo.ID;

                }


            }

            return result;



        }

        public async Task<RelatesToE?> UpdateRelation(RelatesToE relationE)
        {


            RelatesToE? result = await G.E<RelatesToE>()
                            .Where(y => y.ID.Equals(relationE.ID))
                             .Property("RelationshipType", relationE.RelationshipType)
                            .Property("EcoMapLevel", relationE.EcoMapLevel)

                            .FirstAsync();
            if (result != null)
            {
                PersonV? personFrom = await G.E<RelatesToE>()
                               .Where(y => y.ID.Equals(result.ID)).InV<PersonV>().SingleOrDefaultAsync();
                PersonV? personTo = await G.E<RelatesToE>()
                              .Where(y => y.ID.Equals(result.ID)).OutV<PersonV>().SingleOrDefaultAsync();
                if (personFrom != null && personTo != null)
                {
                    result.FromId = personFrom.ID;
                    result.ToId = personTo.ID;

                }


            }

            return result;



        }

        /// <summary>
        /// Delete single relation
        /// </summary>
        /// <param name="guid"></param>
        /// <returns></returns>
        public async Task<IEnumerable<object>> DeleteRelation(Guid guid)
        {


            var response = await G.E(guid).Drop();

            return response;

        }

        /// <summary>
        /// Delete bulk deletion
        /// </summary>
        /// <param name="guids"></param>
        /// <returns></returns>
        public async Task<IEnumerable<object>> DeleteRelations(Guid[] guids)
        {
            return await base.DeleteEdges<RelatesToE>(guids);
        }





        #endregion

    }
}
