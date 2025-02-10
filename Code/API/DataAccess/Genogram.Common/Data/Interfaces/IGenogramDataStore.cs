using Gremlin.Net.Driver;
using Microsoft.AspNetCore.Mvc;
using Genogram.Common.Models;


namespace Genogram.Common.Data.Interfaces
{
    public interface IGenogramDataStore
    {
        public Task<IEnumerable<object>> DeleteEdges<T>(Guid[] guid) where T : Edge;
        public Task<IEnumerable<object>> DeleteVertexes<T>(Guid[] guid) where T : Vertex;
      

        



        //public Task<ResultSet<Dictionary<string, object>>> GetCarerByName(string CarerName);

        //public Task<ResultSet<Dictionary<string, object>>> GetCarerByGUID(Guid GUID);

        //public Task<ResultSet<Dictionary<string, object>>> UpdateCarer(CarerV carerV);

        //public Task<ResultSet<int>> DeleteCarer(Guid carerid);

        //public Task<ResultSet<Dictionary<string, object>>> CreateCarer(CarerV carerV);

        //public Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByName(string PersonName);

        //public Task<ResultSet<Dictionary<string, object>>> GetHouseHoldByGUID(Guid GUID);

        //public Task<ResultSet<Dictionary<string, object>>> UpdateHouseHold(HouseHoldV carerV);

        //public Task<ResultSet<int>> DeleteHouseHold(Guid house_hold_id);

        //public Task<ResultSet<Dictionary<string, object>>> CreateHouseHold(HouseHoldV houseHoldV);




        //public Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByName(string serviceOutletName);

        //public Task<ResultSet<Dictionary<string, object>>> GetServiceOutletByGUID(Guid GUID);

        //public Task<ResultSet<Dictionary<string, object>>> UpdateServiceOutlet(ServiceOutletV _serviceOutletV);

        //public Task<ResultSet<int>> DeleteServiceOutlet(Guid ServiceOutleteID);

        //public Task<ResultSet<Dictionary<string, object>>> CreateServiceOutlet(ServiceOutletV serviceOutletV);




        //public Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByGUID(Guid FromGUID, Guid ToGUID);

        //public Task<ResultSet<Dictionary<string, object>>> GetCarerHouseHoldByID(Guid ID);
        //public Task<ResultSet<Dictionary<string, object>>> UpdateCarerHouseHold(CarerHouseHoldE carerHouseHoldE);

        //public Task<ResultSet<int>> DeleteCarerHouseHold(Guid carerhouseholdid);

        //public Task<ResultSet<Dictionary<string, object>>> CreateCarerHouseHold(CarerHouseHoldRequest _carerHouseholdRequest);


        //public Task<ResultSet<Dictionary<string, object>>> GetPlacementByGUID(Guid FromGUID, Guid ToGUID);

        //public Task<ResultSet<Dictionary<string, object>>> GetPlacementByID(Guid ID);
        //public Task<ResultSet<Dictionary<string, object>>> UpdatePlacement(PlacementE placementE);

        //public Task<ResultSet<int>> DeletePlacement(Guid placementID);

        //public Task<ResultSet<Dictionary<string, object>>> CreatePlacement(PlacementRequest _placementRequest);

    }
}
