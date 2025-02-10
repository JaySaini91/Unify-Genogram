
using Gremlin.Net.Driver;
using Genogram.Common.Models;
 using ExRam.Gremlinq.Core;
using Genogram.Common.Data.Interfaces;
using Genogram.Common.Data.DataStore;




namespace Genogram.Common.Data
{
    public class PersonVDataStore :GenogramDataStore,IGenogramPersonVDataStore
    {
        private IGremlinQuerySource? _g;
        


       
        private readonly GremlinQuerySourceFactory GremlinQuerySourceFactory;

        private IGremlinQuerySource G => _g ??= GremlinQuerySourceFactory.Create();


        public PersonVDataStore(GremlinQuerySourceFactory gremlinQuerySourceFactory) :base(gremlinQuerySourceFactory)
        {
            GremlinQuerySourceFactory = gremlinQuerySourceFactory;
        }

        #region "PersonV"
        /// <summary>
        /// Get Hierachy information of given person id 
        /// </summary>
        /// <param name="_personId"></param>

        /// <returns></returns>
        public async Task<dynamic> GetHierarchy(string personid)
        {

            //ResultSet<dynamic> resultset = await g.SubmitAsync<dynamic>(requestScript:$"g.V().union( g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
            //                                                                                        $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(1).path()" +
            //                                                                                $", g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
            //                                                                                        $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(2).path()" +
            //                                                                                $",g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
            //                                                                                        $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(3).path())" +
            //                                                                                        $".dedup().as('records').fold()");

        
            return await G.V().As("I").Union(_ => _.V()

                  .OfType<PersonV>()
                .Where(s => s.PersonID.Equals(personid))
                .As("s")
               
                .Loop(__ => __.Repeat(__ => __.OutE<RelatesToE>().As("r").OtherV<PersonV>().As("t").SimplePath())
                .Times(1)).Path(),
                __ => __.V()

                  .OfType<PersonV>()
                .Where(s => s.PersonID.Equals(personid))
                .As("s")

                .Loop(__ => __.Repeat(__ => __.OutE<RelatesToE>().As("r").OtherV<PersonV>().As("t").SimplePath())
                .Times(2)).Path(),
                __ => __.V()

                  .OfType<PersonV>()
                .Where(s => s.PersonID.Equals(personid))
                .As("s")

                .Loop(__ => __.Repeat(_ => _.OutE<RelatesToE>().As("r").OtherV<PersonV>().As("t").SimplePath())
                .Times(3)).Path()

                )
                     .Dedup().As("records").Fold();
            
         
             
        }
        /// <summary>
        /// Get by person id
        /// </summary>
        /// <param name="_personId"></param>
        /// <returns></returns>
        public async Task<IEnumerable<PersonV>> GetPersonById(string _personId)
        {

            //ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{personVTable}','PersonID','{PersonID}')");
            
            PersonV[] result = await G.V()
                .OfType<PersonV>()
                .Where(x => x.PersonID == _personId)
                .ToArrayAsync<PersonV>();





            return result;
        }
        /// <summary>
        /// Get Person by GUID
        /// </summary>
        /// <param name="GUID"></param>
        /// <returns></returns>
        public async Task<PersonV?> GetPersonByGUID(Guid GUID)
        {

            PersonV? result = await G.V()
                        
                        .OfType<PersonV>()
                        .Where(x => x.ID.Equals(GUID))                        
                        .FirstOrDefaultAsync<PersonV>();
            
            return result;
        }

        /// <summary>
        /// Create Person 
        /// </summary>
        /// <param name="_person"></param>
        /// <returns></returns>
        public async Task<IEnumerable<PersonV>> CreatePerson(PersonV _person)
        {

            PersonV[] result = await G.AddV<PersonV>(_person)



                .SideEffect(_ => _.Properties<string[]>(f => f.Ethnicities).Drop())
                //.SideEffect(_ => _.Property("Ethnicities", _person.Ethnicities != null ? JsonConvert.SerializeObject(_person.Ethnicities) : null))
                .SideEffect(_ => _.Property("Ethnicities", _person.Ethnicities))



               .SideEffect(_ => _.Properties<string[]>(f => f.MedicalConditions).Drop())
               //.SideEffect(_ => _.Property("MedicalConditions", _person.MedicalConditions != null ? JsonConvert.SerializeObject(_person.MedicalConditions) : null))
               .SideEffect(_ => _.Property("MedicalConditions", _person.MedicalConditions));







            return result;


        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="_person"></param>
        /// <returns></returns>
        public async Task<PersonV?> UpdatePerson(PersonV _person)
        {
            var traversal = G.V<PersonV>(_person.ID)
                    .Property("Name", _person.Name)
                    .Property("PersonID", _person.PersonID)
                    .Property("Passed", _person.Passed)
                    .Property("AgeVerified", _person.AgeVerified)
                    .Property("Age", _person.Age)
                    .Property("Gender", _person.Gender)
                    .Property("CulturalStatus", _person.CulturalStatus);
            if (_person.Ethnicities != null)
            {
                traversal = traversal.SideEffect(_ => _.Properties<string[]>(f => f.Ethnicities).Drop())
                                     .SideEffect(_=>_.Property("Ethnicities", _person.Ethnicities));
            }
            traversal = traversal.Property("PrimaryAddress", _person.PrimaryAddress)
                     .Property("Religion", _person.Religion)
                     .Property("CaseManager", _person.CaseManager)
                     .Property("DOB", _person.DOB)
                     .Property("UnBornChildStatus", _person.UnBornChildStatus)
                     .Property("UnBornChildDetails", _person.UnBornChildDetails);

            if (_person.MedicalConditions != null)
            {
                traversal = traversal.SideEffect(_ => _.Properties<string[]>(f => f.MedicalConditions).Drop())
                                     .SideEffect(_=>_.Property("MedicalConditions", _person.MedicalConditions));
            }

            traversal = traversal.Property("GenderIdentities", _person.GenderIdentities);
            PersonV? result = await traversal.FirstOrDefaultAsync<PersonV>();

                         




            return result;

            


        }

        /// <summary>
        /// Delete Person
        /// </summary>
        /// <param name="guid"></param>
        /// <returns></returns>
        public async Task<IEnumerable<object>> DeletePerson(Guid guid)
        {
           

            IEnumerable<object> result = await G.V()
                        .OfType<PersonV>()
                        .Where(x => x.ID.Equals(guid))
                        .Drop();

            return result;



        }

        public async Task<IEnumerable<object>> DeletePersons(Guid[] guids)
        {
            return await base.DeleteVertexes<PersonV>(guids);
        }



        #endregion






    }
}
