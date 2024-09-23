using DataAccess.Models;
using Gremlin.Net.Driver;

using System.Collections.Immutable;
using System.Linq;
using System.Runtime.InteropServices;
using DataAccess.Models;
using System;
using ExRam.Gremlinq.Core;
using System.Security.Cryptography;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.CosmosDb.AspNet;
using DataAccess.Services;
using ExRam.Gremlinq.Providers.Core;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Support.NewtonsoftJson;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;


namespace DataAccess.Data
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


        public GenogramDataStore( GremlinQuerySourceFactory gremlinQuerySourceFactory)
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




        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetCarerByName(string CarerName)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetCarerByGUID(Guid GUID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.UpdateCarer(CarerV carerV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<int>> IGenogramDataStore.DeleteCarer(Guid carerid)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.CreateCarer(CarerV carerV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetHouseHoldByName(string PersonName)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetHouseHoldByGUID(Guid GUID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.UpdateHouseHold(HouseHoldV carerV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<int>> IGenogramDataStore.DeleteHouseHold(Guid house_hold_id)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.CreateHouseHold(HouseHoldV houseHoldV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetServiceOutletByName(string serviceOutletName)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetServiceOutletByGUID(Guid GUID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.UpdateServiceOutlet(ServiceOutletV _serviceOutletV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<int>> IGenogramDataStore.DeleteServiceOutlet(Guid ServiceOutleteID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.CreateServiceOutlet(ServiceOutletV serviceOutletV)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetCarerHouseHoldByGUID(Guid FromGUID, Guid ToGUID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetCarerHouseHoldByID(Guid ID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.UpdateCarerHouseHold(CarerHouseHoldE carerHouseHoldE)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<int>> IGenogramDataStore.DeleteCarerHouseHold(Guid carerhouseholdid)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.CreateCarerHouseHold(CarerHouseHoldRequest _carerHouseholdRequest)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetPlacementByGUID(Guid FromGUID, Guid ToGUID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.GetPlacementByID(Guid ID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.UpdatePlacement(PlacementE placementE)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<int>> IGenogramDataStore.DeletePlacement(Guid placementID)
        {
            throw new NotImplementedException();
        }

        Task<ResultSet<Dictionary<string, object>>> IGenogramDataStore.CreatePlacement(PlacementRequest _placementRequest)
        {
            throw new NotImplementedException();
        }


        #endregion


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
                              .FirstOrDefaultAsync<RelatesToE>();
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

            RelatesToE? result =  await G.V<PersonV>(relationE.ToId)
                            .AddE<RelatesToE>(relationE)
                               .To(__ => __.V<PersonV>(relationE.FromId))
                            .Property("RelationshipType", relationE.RelationshipType)
                            .Property("EcoMapLevel", relationE.EcoMapLevel)
                            .Property("FromId",relationE.FromId)
                            .Property("ToId",relationE.ToId)
                            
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


        public async Task<IEnumerable<object>> DeleteRelation(Guid guid)
        {
            

            var response = await G.E(guid).Drop();

            return response;

        }





        #endregion

        //#region "CarerHouseHoldE"

        //public async Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByGUID(Guid FromGUID, Guid ToGUID)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().hasLabel('{carerhouseholdETable}')" +
        //                                                                                                                                    $".where(" +
        //                                                                                                                                        $"inV().has('id','{FromGUID}')  " +
        //                                                                                                                                        $".and()" +
        //                                                                                                                                        $".outV().has('id','{ToGUID}') )");
        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByID(Guid ID)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{ID}')");



        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> UpdateCarerHouseHold(CarerHouseHoldE _carehouseholdE)
        //{

        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{_carehouseholdE.ID}')" +
        //                                                     $".property('RelationshipToCarer','{_carehouseholdE.relationship_to_carer}')");





        //    return resultset;
        //}

        //public async Task<ResultSet<int>> DeleteCarerHouseHold(Guid guid)
        //{
        //    ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{guid}').drop()");



        //    return response;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> CreateCarerHouseHold(CarerHouseHoldRequest carerhouseholdE)
        //{

        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V('{carerhouseholdE.from_carer_id}')" +
        //                                                 $".as('target')" +
        //                                                 $".V('{carerhouseholdE.to_household_id}')" +
        //                                                 $".as('source')" +
        //                                                 $".addE('{carerhouseholdETable}')" +
        //                                                 $".from('source')" +
        //                                                 $".to('target')" +
        //                                                 $".property('RelationshipToCarer','{carerhouseholdE.relationship_to_carer}')"

        //                                                 );



        //    return resultset;
        //}

        //#endregion


        //#region "CarerV"

        //public async Task<ResultSet<Dictionary<string, object>>> GetCarerByName(string CarerName)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{carerVTable}','CarerName','{CarerName}')");


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> GetCarerByGUID(Guid GUID)
        //{
        //    var query = $"g.V().has('{carerVTable}','id','{GUID}')";
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> UpdateCarer(CarerV carerV)
        //{
        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{carerVTable}','id','{carerV.ID}')" +
        //                                                                             $".property('CarerName','{carerV.carer_name}')" +
        //                                                                            $".property('CarerType','{carerV.carer_type}')" +
        //                                                                            $".property('CarerEntityType','{carerV.carer_entity_type}')" +
        //                                                                            $".property('CarerEntityStatus','{carerV.carer_entity_status}')" +
        //                                                                            $".property('CarerEntityServiceOutlet','{carerV.care_entity_serviceoutlet}')" 


        //                                                                            );


        //    return response;
        //}

        //public async Task<ResultSet<int>> DeleteCarer(Guid carerid)
        //{
        //    ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{carerVTable}','id','{carerid}').drop()");

        //    return response;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> CreateCarer(CarerV carerV)
        //{


        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{carerVTable}')" +
        //                                                                              $".property('CarerName','{carerV.carer_name}')" +
        //                                                                            $".property('CarerType','{carerV.carer_type}')" +
        //                                                                            $".property('CarerEntityType','{carerV.carer_entity_type}')" +
        //                                                                            $".property('CarerEntityStatus','{carerV.carer_entity_status}')" +
        //                                                                            $".property('CarerEntityServiceOutlet','{carerV.care_entity_serviceoutlet}')"+
        //                                                                            $".property('id','{carerV.ID}')" +
        //                                                                            $".property('pk','{carerV.ID}')"
        //                                                                            );




        //    return response;
        //}

        //#endregion

        //#region "HouseHoldV"

        //public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByName(string PersonName)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','PersonName','{PersonName}')");


        //    return resultset;
        //}
        //public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByPersonID(string PersonID)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','PersonID','{PersonID}')");


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByGUID(Guid GUID)
        //{
        //    var query = $"g.V().has('{householdVTable}','id','{GUID}')";
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> UpdateHouseHold(HouseHoldV houseHoldV)
        //{
        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','id','{houseHoldV.ID}')" +
        //                                                                            $".property('PersonID','{houseHoldV.person_ID}')" +
        //                                                                           $".property('PersonName','{houseHoldV.person_name}')" +
        //                                                                           $".property('PersonType','{houseHoldV.person_type}')" +
        //                                                                           $".property('Address','{houseHoldV.address}')" 



        //                                                                           );


        //    return response;
        //}

        //public async Task<ResultSet<int>> DeleteHouseHold(Guid house_hold_id)
        //{
        //     ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{householdVTable}','id','{house_hold_id}').drop()");

        //    return response;
        //}

        //    public async Task<ResultSet<Dictionary<string, object>>> CreateHouseHold(HouseHoldV houseHoldV)
        //{
        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{householdVTable}')" +
        //                                                                              $".property('PersonID','{houseHoldV.person_ID}')" +
        //                                                                           $".property('PersonName','{houseHoldV.person_name}')" +
        //                                                                           $".property('PersonType','{houseHoldV.person_type}')" +
        //                                                                           $".property('Address','{houseHoldV.address}')" +
        //                                                                           $".property('id','{houseHoldV.ID}')" +
        //                                                                           $".property('pk','{houseHoldV.ID}')"
        //                                                                           );




        //    return response;
        //}
        //#endregion

        //#region "ServiceOutletV"



        //public async Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByName(string serviceOutletName)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{serviceoutletVTable}','ServiceOutletName','{serviceOutletName}')");


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByGUID(Guid GUID)
        //{
        //    var query = $"g.V().has('{serviceoutletVTable}','id','{GUID}')";
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> UpdateServiceOutlet(ServiceOutletV _serviceoutletV)
        //{
        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{serviceoutletVTable}','id','{_serviceoutletV.ID}')" +
        //                                                                           $".property('ServiceOutletName','{_serviceoutletV.service_outlet}')" +
        //                                                                          $".property('ServiceOutletAlternateName','{_serviceoutletV.service_outlet_alternate_name}')" +
        //                                                                          $".property('ServiceProvider','{_serviceoutletV.service_provider}')" +
        //                                                                          $".property('ServiceOutletServiceType','{_serviceoutletV.service_outlet_service_type}')" +
        //                                                                          $".property('BusinessUnitRegion','{_serviceoutletV.business_unit_region}')" 



        //                                                                          );


        //    return response;
        //}

        //public async Task<ResultSet<int>> DeleteServiceOutlet(Guid ServiceOutleteID)
        //{
        //    ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{serviceoutletVTable}','id','{ServiceOutleteID}').drop()");

        //    return response;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> CreateServiceOutlet(ServiceOutletV _serviceoutletV)
        //{
        //    ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{serviceoutletVTable}')" +
        //                                                                               $".property('ServiceOutletName','{_serviceoutletV.service_outlet}')" +
        //                                                                          $".property('ServiceOutletAlternateName','{_serviceoutletV.service_outlet_alternate_name}')" +
        //                                                                          $".property('ServiceProvider','{_serviceoutletV.service_provider}')" +
        //                                                                          $".property('ServiceOutletServiceType','{_serviceoutletV.service_outlet_service_type}')" +
        //                                                                          $".property('BusinessUnitRegion','{_serviceoutletV.business_unit_region}')"+
        //                                                                           $".property('id','{_serviceoutletV.ID}')" +
        //                                                                           $".property('pk','{_serviceoutletV.ID}')"
        //                                                                           );




        //    return response;
        //}
        //#endregion


        //#region "PlacementE"

        //public async Task<ResultSet<Dictionary<string, object>>> GetPlacementByGUID(Guid FromGUID, Guid ToGUID)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().hasLabel('{placementETable}')" +
        //                                                                                                                                    $".where(" +
        //                                                                                                                                        $"inV().has('id','{FromGUID}')  " +
        //                                                                                                                                        $".and()" +
        //                                                                                                                                        $".outV().has('id','{ToGUID}') )");
        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> GetPlacementByID(Guid ID)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{placementETable}','id','{ID}')");



        //    return resultset;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> UpdatePlacement(PlacementE placementE)
        //{
        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{placementETable}','id','{placementE.ID}')" +
        //                                                   $".property('PlacementType','{placementE.placement_type}')");





        //    return resultset;
        //}

        //public async Task<ResultSet<int>> DeletePlacement(Guid placementID)
        //{
        //    ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.E().has('{placementETable}','id','{placementID}').drop()");



        //    return response;
        //}

        //public async Task<ResultSet<Dictionary<string, object>>> CreatePlacement(PlacementRequest _placementRequest)
        //{

        //    ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V('{_placementRequest.from_person_id}')" +
        //                                                 $".as('target')" +
        //                                                 $".V('{_placementRequest.to_placementtype_id}')" +
        //                                                 $".as('source')" +
        //                                                 $".addE('{placementETable}')" +
        //                                                 $".from('source')" +
        //                                                 $".to('target')" +
        //                                                 $".property('PlacementType','{_placementRequest.placement_type}')"

        //                                                 );



        //    return resultset;
        //}


        //#endregion

    }
}
