import * as CONSTANTS from "./constants.js" ;
import { RelationshipLookup } from "../relationshiplookup.service"
export class StaticRelationshipLookup extends RelationshipLookup{
    constructor(loadSettings){
        super(loadSettings)
        this.loadSettings = loadSettings;
    }
    //method to return the string
    getRelationshipName(crmRelationshipTypeID){

        switch (crmRelationshipTypeID){
            case "ea1d45da-736d-ea11-a811-000d3ad1972a": return "Father"; break;
            case "75f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Mother"; break;
            case "fa66df7b-736d-ea11-a811-000d3ad1972a": return "Grand Mother"; break;
            case "ea7333a2-736d-ea11-a811-000d3ad1972a": return "Brother"; break;
            case "f077bf88-736d-ea11-a811-000d3ad1972a": return "Grand Father"; break;
            case "91f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Unknown 1"; break;
            case "89f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Parental Grand Mother"; break;
            case "87f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Parental Grand Father"; break;
            default: return "Unknown";
        }
    }
}