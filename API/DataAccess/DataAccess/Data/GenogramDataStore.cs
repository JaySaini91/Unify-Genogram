using DataAccess.Models;
using Gremlin.Net.Driver;
using Gremlin.Net.Process.Traversal;
using Gremlin.Net.Structure;
using Newtonsoft.Json.Linq;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Collections.Immutable;
using System.Linq;
using System.Runtime.InteropServices;
using static DataAccess.Models.Records;
using System;

namespace DataAccess.Data
{
    public class GenogramDataStore : IGenogramDataStore
    {
        private readonly GremlinClient gremlinClient;
        #region cosmos Table Names"
        private const string personVTable = "Person";
        private const string carerVTable = "Carer";
        private const string householdVTable = "HouseHold";
        private const string serviceoutletVTable = "ServiceOutlet";

        private const string relationshipETable = "RelatesTo";
        private const string carerhouseholdETable = "CarerHouseHolds";
        private const string placementETable = "Placements";

        #endregion



        public GenogramDataStore(GremlinClient gremlinClient) 
        {
            this.gremlinClient = gremlinClient;
            

        }
        #region "PersonV"
        /// <summary>
        /// Get Hierachy information of given person id 
        /// </summary>
        /// <param name="personid"></param>
        /// <returns></returns>
        public async Task<ResultSet<dynamic>> GetHierarchy(string personid)
        {

            ResultSet<dynamic> resultset = await gremlinClient.SubmitAsync<dynamic>(requestScript: $"g.V().union( g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
                                                                                                    $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(1).path()" +
                                                                                            $", g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
                                                                                                    $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(2).path()" +
                                                                                            $",g.V().has('{personVTable}','PersonID','{personid}').as('s')" +
                                                                                                    $".repeat(outE('{relationshipETable}').as('r').otherV().as('t').simplePath()).times(3).path())" +
                                                                                                    $".dedup().as('records').fold()");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetPersonById(string PersonID)
        {
            
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{personVTable}','PersonID','{PersonID}')");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetPersonByGUID(Guid GUID)
        {
            var query = $"g.V().has('{personVTable}','id','{GUID}')";
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreatePerson(Records.PersonV _personV)
        {

             ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{personVTable}')" +
                                                                                     $".property('Name','{_personV.Name}')" +
                                                                                     $".property('PersonID','{_personV.PersonID}')" +
                                                                                     $".property('Age','{_personV.Age}')" +
                                                                                     $".property('Gender','{_personV.Gender}')" +
                                                                                     $".property('CulturalStatus','{_personV.CulturalStatus}')" +
                                                                                     $".property('Ethnicity','{_personV.Ethnicity}')" +
                                                                                     $".property('PrimaryAddress','{_personV.PrimaryContactAddress}')" +
                                                                                     $".property('id','{_personV.ID}')" +
                                                                                     $".property('pk','{_personV.ID}')"
                                                                                     );




            return response;


        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdatePerson(Records.PersonV _personV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{personVTable}','id','{_personV.ID}')" +
                                                                                      $".property('Name','{_personV.Name}')" +
                                                                                     $".property('PersonID','{_personV.PersonID}')" +
                                                                                     $".property('Age','{_personV.Age}')" +
                                                                                     $".property('Gender','{_personV.Gender}')" +
                                                                                     $".property('CulturalStatus','{_personV.CulturalStatus}')" +
                                                                                     $".property('Ethnicity','{_personV.Ethnicity}')" +
                                                                                     $".property('PrimaryAddress','{_personV.PrimaryContactAddress}')"

                                                                                     );


            return response;


        }


        public async Task<ResultSet<int>> DeletePerson(Guid guid)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{personVTable}','id','{guid}').drop()");

            return response;



        }
        #endregion

        #region "CarerV"

        public async Task<ResultSet<Dictionary<string, object>>> GetCarerByName(string CarerName)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{carerVTable}','CarerName','{CarerName}')");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetCarerByGUID(Guid GUID)
        {
            var query = $"g.V().has('{carerVTable}','id','{GUID}')";
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdateCarer(CarerV carerV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{carerVTable}','id','{carerV.ID}')" +
                                                                                     $".property('CarerName','{carerV.carer_name}')" +
                                                                                    $".property('CarerType','{carerV.carer_type}')" +
                                                                                    $".property('CarerEntityType','{carerV.carer_entity_type}')" +
                                                                                    $".property('CarerEntityStatus','{carerV.carer_entity_status}')" +
                                                                                    $".property('CarerEntityServiceOutlet','{carerV.care_entity_serviceoutlet}')" 
                                                                                    

                                                                                    );


            return response;
        }

        public async Task<ResultSet<int>> DeleteCarer(Guid carerid)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{carerVTable}','id','{carerid}').drop()");

            return response;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreateCarer(CarerV carerV)
        {


            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{carerVTable}')" +
                                                                                      $".property('CarerName','{carerV.carer_name}')" +
                                                                                    $".property('CarerType','{carerV.carer_type}')" +
                                                                                    $".property('CarerEntityType','{carerV.carer_entity_type}')" +
                                                                                    $".property('CarerEntityStatus','{carerV.carer_entity_status}')" +
                                                                                    $".property('CarerEntityServiceOutlet','{carerV.care_entity_serviceoutlet}')"+
                                                                                    $".property('id','{carerV.ID}')" +
                                                                                    $".property('pk','{carerV.ID}')"
                                                                                    );




            return response;
        }

        #endregion

        #region "HouseHoldV"

        public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByName(string PersonName)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','PersonName','{PersonName}')");


            return resultset;
        }
        public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByPersonID(string PersonID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','PersonID','{PersonID}')");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByGUID(Guid GUID)
        {
            var query = $"g.V().has('{householdVTable}','id','{GUID}')";
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdateHouseHold(HouseHoldV houseHoldV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{householdVTable}','id','{houseHoldV.ID}')" +
                                                                                    $".property('PersonID','{houseHoldV.person_ID}')" +
                                                                                   $".property('PersonName','{houseHoldV.person_name}')" +
                                                                                   $".property('PersonType','{houseHoldV.person_type}')" +
                                                                                   $".property('Address','{houseHoldV.address}')" 
                                                                                   


                                                                                   );


            return response;
        }

        public async Task<ResultSet<int>> DeleteHouseHold(Guid house_hold_id)
        {
             ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{householdVTable}','id','{house_hold_id}').drop()");

            return response;
        }

            public async Task<ResultSet<Dictionary<string, object>>> CreateHouseHold(HouseHoldV houseHoldV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{householdVTable}')" +
                                                                                      $".property('PersonID','{houseHoldV.person_ID}')" +
                                                                                   $".property('PersonName','{houseHoldV.person_name}')" +
                                                                                   $".property('PersonType','{houseHoldV.person_type}')" +
                                                                                   $".property('Address','{houseHoldV.address}')" +
                                                                                   $".property('id','{houseHoldV.ID}')" +
                                                                                   $".property('pk','{houseHoldV.ID}')"
                                                                                   );




            return response;
        }
        #endregion

        #region "ServiceOutletV"



        public async Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByName(string serviceOutletName)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{serviceoutletVTable}','ServiceOutletName','{serviceOutletName}')");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByGUID(Guid GUID)
        {
            var query = $"g.V().has('{serviceoutletVTable}','id','{GUID}')";
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: query);


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdateServiceOutlet(ServiceOutletV _serviceoutletV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V().has('{serviceoutletVTable}','id','{_serviceoutletV.ID}')" +
                                                                                   $".property('ServiceOutletName','{_serviceoutletV.service_outlet}')" +
                                                                                  $".property('ServiceOutletAlternateName','{_serviceoutletV.service_outlet_alternate_name}')" +
                                                                                  $".property('ServiceProvider','{_serviceoutletV.service_provider}')" +
                                                                                  $".property('ServiceOutletServiceType','{_serviceoutletV.service_outlet_service_type}')" +
                                                                                  $".property('BusinessUnitRegion','{_serviceoutletV.business_unit_region}')" 



                                                                                  );


            return response;
        }

        public async Task<ResultSet<int>> DeleteServiceOutlet(Guid ServiceOutleteID)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.V().has('{serviceoutletVTable}','id','{ServiceOutleteID}').drop()");

            return response;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreateServiceOutlet(ServiceOutletV _serviceoutletV)
        {
            ResultSet<Dictionary<string, object>> response = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.addV('{serviceoutletVTable}')" +
                                                                                       $".property('ServiceOutletName','{_serviceoutletV.service_outlet}')" +
                                                                                  $".property('ServiceOutletAlternateName','{_serviceoutletV.service_outlet_alternate_name}')" +
                                                                                  $".property('ServiceProvider','{_serviceoutletV.service_provider}')" +
                                                                                  $".property('ServiceOutletServiceType','{_serviceoutletV.service_outlet_service_type}')" +
                                                                                  $".property('BusinessUnitRegion','{_serviceoutletV.business_unit_region}')"+
                                                                                   $".property('id','{_serviceoutletV.ID}')" +
                                                                                   $".property('pk','{_serviceoutletV.ID}')"
                                                                                   );




            return response;
        }
        #endregion

        #region "RelationshipE"

        public async Task<ResultSet<Dictionary<string, object>>> GetRelationshipByGUID(Guid FromGUID, Guid ToGUID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().hasLabel('{relationshipETable}')" +
                                                                                                                                            $".where(" +
                                                                                                                                                $"inV().has('id','{FromGUID}')  " +
                                                                                                                                                $".and()" +
                                                                                                                                                $".outV().has('id','{ToGUID}') )");


            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetRelationshipByID(Guid ID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{relationshipETable}','id','{ID}')");



            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreateRelation(RelationshipRequest relationE)
        {

            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V('{relationE.FromId}')" +
                                                         $".as('target')" +
                                                         $".V('{relationE.ToId}')" +
                                                         $".as('source')" +
                                                         $".addE('{relationshipETable}')" +
                                                         $".from('source')" +
                                                         $".to('target')" +
                                                         $".property('RelationshipType','{relationE.RelationshipType}')" +
                                                         $".property('EcoMapLevel',{relationE.EcoMapLevel})"
                                                         );



            return resultset;



        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdateRelation(RelationshipE relationE)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{relationshipETable}','id','{relationE.ID}')" +
                                                             $".property('RelationshipType','{relationE.RelationshipType}')" +
                                                             $".property('EcoMapLevel',{relationE.EcoMapLevel})");




            return resultset;

        }


        public async Task<ResultSet<int>> DeleteRelation(Guid guid)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.E().has('{relationshipETable}','id','{guid}').drop()");



            return response;

        }





        #endregion

        #region "CarerHouseHoldE"

        public async Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByGUID(Guid FromGUID, Guid ToGUID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().hasLabel('{carerhouseholdETable}')" +
                                                                                                                                            $".where(" +
                                                                                                                                                $"inV().has('id','{FromGUID}')  " +
                                                                                                                                                $".and()" +
                                                                                                                                                $".outV().has('id','{ToGUID}') )");
            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByID(Guid ID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{ID}')");



            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdateCarerHouseHold(CarerHouseHoldE _carehouseholdE)
        {

            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{_carehouseholdE.ID}')" +
                                                             $".property('RelationshipToCarer','{_carehouseholdE.relationship_to_carer}')" );
                                                             




            return resultset;
        }

        public async Task<ResultSet<int>> DeleteCarerHouseHold(Guid guid)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.E().has('{carerhouseholdETable}','id','{guid}').drop()");



            return response;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreateCarerHouseHold(CarerHouseHoldRequest carerhouseholdE)
        {

            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V('{carerhouseholdE.from_carer_id}')" +
                                                         $".as('target')" +
                                                         $".V('{carerhouseholdE.to_household_id}')" +
                                                         $".as('source')" +
                                                         $".addE('{carerhouseholdETable}')" +
                                                         $".from('source')" +
                                                         $".to('target')" +
                                                         $".property('RelationshipToCarer','{carerhouseholdE.relationship_to_carer}')" 
                                                        
                                                         );



            return resultset;
        }

        #endregion

        #region "PlacementE"

        public async Task<ResultSet<Dictionary<string, object>>> GetPlacementByGUID(Guid FromGUID, Guid ToGUID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().hasLabel('{placementETable}')" +
                                                                                                                                            $".where(" +
                                                                                                                                                $"inV().has('id','{FromGUID}')  " +
                                                                                                                                                $".and()" +
                                                                                                                                                $".outV().has('id','{ToGUID}') )");
            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> GetPlacementByID(Guid ID)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{placementETable}','id','{ID}')");



            return resultset;
        }

        public async Task<ResultSet<Dictionary<string, object>>> UpdatePlacement(PlacementE placementE)
        {
            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.E().has('{placementETable}','id','{placementE.ID}')" +
                                                           $".property('PlacementType','{placementE.placement_type}')");





            return resultset;
        }

        public async Task<ResultSet<int>> DeletePlacement(Guid placementID)
        {
            ResultSet<int> response = await gremlinClient.SubmitAsync<int>(requestScript: $"g.E().has('{placementETable}','id','{placementID}').drop()");



            return response;
        }

        public async Task<ResultSet<Dictionary<string, object>>> CreatePlacement(PlacementRequest _placementRequest)
        {

            ResultSet<Dictionary<string, object>> resultset = await gremlinClient.SubmitAsync<Dictionary<string, object>>(requestScript: $"g.V('{_placementRequest.from_person_id}')" +
                                                         $".as('target')" +
                                                         $".V('{_placementRequest.to_placementtype_id}')" +
                                                         $".as('source')" +
                                                         $".addE('{placementETable}')" +
                                                         $".from('source')" +
                                                         $".to('target')" +
                                                         $".property('PlacementType','{_placementRequest.placement_type}')"

                                                         );



            return resultset;
        }
        #endregion

    }
}
