import * as CONSTANTS from "../utils/constants.js" ;
import { DataProvider } from "../dataprovider.service"
import * as graphlib  from "@dagrejs/graphlib";

export class CRMODataProvider extends DataProvider{
    constructor(loadSettings){
        super(loadSettings)
        this.loadSettings = loadSettings;
    }
    //method to return the string
    readData(personID){

        var personEndpoint = "https://unify-genopoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%27"+this.loadSettings.personID+"%27)";

        var dataset = this.callAPI(personEndpoint);
        var personObj = this.getPersonDetailsFromResponse(dataset);
        this.addGraphNode(personObj);
        this.getPersonRelationships(personObj, 0); // Current level is sent as 0
        console.debug(this.loadSettings.graph.nodes())
        console.debug(this.loadSettings.graph.edges())
        console.debug(JSON.stringify(graphlib.json.write(this.loadSettings.graph)))

        return null;
    }

    /* Moved to Data Provider Class*/
    addGraphNode_dep(personObj){
        var graph = this.loadSettings.graph;
        graph.setNode(personObj.personID, personObj);
    }

    /* Moved to Data Provider Class*/
    addGraphEdge_dep(sourcePersonObj, targetPersonObj, rel){

        var graph = this.loadSettings.graph;
        graph.setEdge(sourcePersonObj.personID, targetPersonObj.personID, rel);
    }

     /* Moved to Data Provider Class*/
    getPersonDetailsFromResponse(dataset){
        var personObj = new Object();
        var jsonResponse = JSON.parse(dataset);
        personObj.fullName = jsonResponse.value[0].fullname
        personObj.contactID = jsonResponse.value[0].contactid
        personObj.personID = jsonResponse.value[0].hs_personid; 
        if(personObj.personID) personObj.personID = personObj.personID.trim();
        return personObj;
       // alert(jsonResponse.value)
    }

    getPersonRelationships(personObj, currentLevel){
        var contactID = personObj.contactID;
        if (currentLevel >= this.loadSettings.level) // Recursion exit
            return; 
        if (this.loadSettings._person_rel_read_check[contactID]){
            console.debug("Contact details for = "+ contactID +"have already been retrived, hence exiting");
            return ;
        }

        var relationshipUrlString = "https://unify-genopoc.api.crm6.dynamics.com/api/data/v9.1/hs_involvedpersons?$filter=(hs_Person/contactid%20eq%20"+contactID+")";

        var dataset = this.callAPI(relationshipUrlString);
        // Check for API response
        this.loadSettings._person_rel_read_check[contactID] = true ; // This is to mark that the relationship for this person have already been retrived.
        this.parsePersonRelationshipsResponse(personObj, dataset, currentLevel);
        return null;


    }

    parsePersonRelationshipsResponse(fromPersonObj, dataset, currentLevel){
        var jsonResponse = JSON.parse(dataset);
        //jsonResponse.value.forEach(rel => 
        
        for (var i=0; i < jsonResponse.value.length; i++)
        { // Loop  through relationships
            var rel = jsonResponse.value[i];

        console.log (rel._hs_involvementrole_value, rel.hs_name);
        //alert(rel._hs_involvementrole_value + rel.hs_name);
        var toPersonObj = new Object();
      
        toPersonObj.fullName = rel.hs_name;
        toPersonObj.relationship_id = rel._hs_involvementrole_value;
        toPersonObj.relationshipName = this.loadSettings.relationshipLookup.getRelationshipName(rel._hs_involvementrole_value);
        toPersonObj.contactID = rel._hs_preferredname_value;
        //toPersonObj.personID = jsonResponse.value[0].hs_personid; // This is error 
        toPersonObj.personID = rel.hs_personid;
        if(toPersonObj.personID) toPersonObj.personID  = toPersonObj.personID.trim();
        this.addGraphNode(toPersonObj);
        console.log("Add graph node = "+ toPersonObj.personID)
        this.addGraphEdge(fromPersonObj, toPersonObj, toPersonObj.relationshipName )
        console.log("add edge "+ fromPersonObj.personID + " "+ toPersonObj.personID)
        // Now put this object in the graphlib instance
        this.getPersonRelationships(toPersonObj, currentLevel+1) // Recursion trigger

       }
       //);

    }

    parsePersonRelationshipsResponse_v2(fromPersonObj, dataset, currentLevel){
        var jsonResponse = JSON.parse(dataset);
        //jsonResponse.value.forEach(rel => 
        
        for (var i=0; i < jsonResponse.value.length; i++)
        { // Loop  through relationships
            var rel = jsonResponse.value[i];

        console.log (rel._hs_involvementrole_value, rel.hs_name);
        //alert(rel._hs_involvementrole_value + rel.hs_name);
        var toPersonObj = new Object();
      
        toPersonObj.fullName = rel.hs_name;
        toPersonObj.relationship_id = rel._hs_involvementrole_value;
        toPersonObj.relationshipName = this.loadSettings.relationshipLookup.getRelationshipName(rel._hs_involvementrole_value);
        toPersonObj.contactID = rel._hs_preferredname_value;
        //toPersonObj.personID = jsonResponse.value[0].hs_personid; // This is error 
        toPersonObj.personID = rel.hs_personid;
        if(toPersonObj.personID) toPersonObj.personID  = toPersonObj.personID.trim();
        this.addGraphNode(toPersonObj);
        console.log("Add graph node = "+ toPersonObj.personID)
        this.addGraphEdge(fromPersonObj, toPersonObj, toPersonObj.relationshipName )
        console.log("add edge "+ fromPersonObj.personID + " "+ toPersonObj.personID)
        // Now put this object in the graphlib instance
        //this.getPersonRelationships(toPersonObj, currentLevel+1) // Recursion trigger

       }

       for (var i=0; i < jsonResponse.value.length; i++)
        { // Loop  through relationships
            var rel = jsonResponse.value[i];

        console.log (rel._hs_involvementrole_value, rel.hs_name);
        //alert(rel._hs_involvementrole_value + rel.hs_name);
        var toPersonObj = new Object();
      
        toPersonObj.fullName = rel.hs_name;
        toPersonObj.relationship_id = rel._hs_involvementrole_value;
        toPersonObj.relationshipName = this.loadSettings.relationshipLookup.getRelationshipName(rel._hs_involvementrole_value);
        toPersonObj.contactID = rel._hs_preferredname_value;
        //toPersonObj.personID = jsonResponse.value[0].hs_personid; // This is error 
        toPersonObj.personID = rel.hs_personid;
        if(toPersonObj.personID) toPersonObj.personID  = toPersonObj.personID.trim();
       
        this.getPersonRelationships(toPersonObj, currentLevel+1) // Recursion trigger

       }
      

    }



    getPersonDetailsFromInvolvedPeopleResponce(){
        
    }
}