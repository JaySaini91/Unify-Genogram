var SETTING_MODE_CRM = 'crm'
var SETTING_MODE_GRAPH = 'graph'

// Abstract 

class Renderer{
    constructor(name){
        this.name = name;
    }
    //method to return the string
    render(dataset){
        return (`Name of person: ${this.name}`);
    }
}

// Implementation
class GenogramRenderer extends Renderer{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    render(loadSettings){
        this.loadSettings = loadSettings
        //return (`call to render genogram ${this.loadSettings.mode}`);
        let dataProvider = null;
        if (loadSettings.mode == SETTING_MODE_CRM)
        dataProvider = new CRMODataProvider(loadSettings);        
        loadSettings.DataProvider = dataProvider
        
        var backendDataSet = dataProvider.readData(loadSettings); // TO DO Implementation pending
        
        let transformationProvider = new GenogramCRMTransformationProvider(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
        renderGenoDiagramData(transformedDataSet, 1);

    }
}


class TransformationProvider{
    constructor(loadSettings){
        this.loadSettings = loadSettings;
    }
    //method to return the string
    transform(dataset){
        return null;
    }
}

class GenogramCRMTransformationProvider extends TransformationProvider{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    transform(dataset){
        return null;
    }
}

class DataProvider{
    constructor(loadSettings){
        
        this.loadSettings = loadSettings;
    }
    //method to return the string
    readData(dataset){
        return null;
    }

    callAPI( urlString){
        var req = new XMLHttpRequest();
        if (!urlString)
             urlString = "https://unify-commonpoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%279308043U%27)"
        
        req.open("GET", urlString, false); // true will make a sync call.
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        //req.setRequestHeader("Authorization", "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSIsImtpZCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSJ9.eyJhdWQiOiJodHRwczovL3VuaWZ5LWNvbW1vbnBvYy5hcGkuY3JtNi5keW5hbWljcy5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC85NWI5MDdjMi03NTJiLTQ4NTAtODhhZC04NjkzOWNlNTIyZjAvIiwiaWF0IjoxNjY4MDgzNDA5LCJuYmYiOjE2NjgwODM0MDksImV4cCI6MTY2ODA4NzMwOSwiYWlvIjoiRTJaZ1lEZ2VxOC9semRpU1phTXZjUEw1bVF2ckFBPT0iLCJhcHBpZCI6ImQ4NTM0YTY0LTQxYjUtNDI1Mi1hZmQ3LTY0YTA2NWU3ZDllNyIsImFwcGlkYWNyIjoiMSIsImlkcCI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0Lzk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMC8iLCJvaWQiOiI0YTkwNTRlNy03NzYxLTQzY2ItOWNkMC01ZmRlYWViNmU5OTQiLCJyaCI6IjAuQVdjQXdnZTVsU3QxVUVpSXJZYVRuT1VpOEFjQUFBQUFBQUFBd0FBQUFBQUFBQUJuQUFBLiIsInN1YiI6IjRhOTA1NGU3LTc3NjEtNDNjYi05Y2QwLTVmZGVhZWI2ZTk5NCIsInRpZCI6Ijk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMCIsInV0aSI6Ikw5OTVEdVktemtDSXVOOFlOOEdzQUEiLCJ2ZXIiOiIxLjAifQ.VMTuXWQmzC0szD_zOhjP737lLJhEaEmbHySJfc4BVBgIjuuRqtSR1AsTjU99lLTD3V7egPrP3Ha5u2R_K5rvo5ZgHwODHcngseTXnxRc3vxvA8gDY9UJmoFbUM2ptssq2Fs9iPuHzJ4VdcTMcjDnU80MoJpnag2T8PXQQFfPKTOH2SoitaSJLeuFnr9L7RAvyl1ERpW8nCJDe4Dc2uzdgb8PCK_QOlSM-A4iEPJnNyf6t-aHhnrwmGJsUaIyrmiUhWVTmCbCVy-P7bVEOZT8EoGA4Bfq7ZgDdIcP0JLXoUk88NUONQisWMWbr2vIMfpxGvLzNww6vA4Va9DVZneDIg");
        req.setRequestHeader("Authorization",this.loadSettings.authenticator.getToken());
        req.onreadystatechange = function () {
            if (this.readyState === 4) {
                req.onreadystatechange = null;
                if (this.status === 200) {
                    var a = 1;
                } else {
    
                }
            }
        };
        //req.send(JSON.stringify(entity));
        req.send();
        alert(req.responseText)
        return req.responseText;

    }

    authenticate(){

    }
}

class CRMODataProvider extends DataProvider{
    constructor(loadSettings){
        super(loadSettings)
        this.loadSettings = loadSettings;
    }
    //method to return the string
    readData(personID){

        var personEndpoint = "https://unify-commonpoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%27"+this.loadSettings.personID+"%27)";

        var dataset = this.callAPI(personEndpoint);
        var personObj = this.getPersonDetailsFromResponse(dataset);
        this.addGraphNode(personObj);
        this.getPersonRelationships(personObj, 0); // Current level is sent as 0
        console.debug(this.loadSettings.graph.nodes())
        console.debug(this.loadSettings.graph.edges())

        return null;
    }

    addGraphNode(personObj){
        var graph = this.loadSettings.graph;
        graph.setNode(personObj.personID, personObj);
    }

    addGraphEdge(sourcePersonObj, targetPersonObj, rel){

        var graph = this.loadSettings.graph;
        graph.setEdge(sourcePersonObj.personID, targetPersonObj.personID, rel);
    }

    getPersonDetailsFromResponse(dataset){
        var personObj = new Object();
        var jsonResponse = JSON.parse(dataset);
        personObj.fullName = jsonResponse.value[0].fullname
        personObj.contactID = jsonResponse.value[0].contactid
        personObj.personID = jsonResponse.value[0].hs_personid; 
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

        var relationshipUrlString = "https://unify-commonpoc.api.crm6.dynamics.com/api/data/v9.1/hs_involvedpersons?$filter=(hs_Person/contactid%20eq%20"+contactID+")";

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
        toPersonObj.personID = jsonResponse.value[0].hs_personid;
        this.addGraphNode(toPersonObj);
        console.log("Add graph node = "+ toPersonObj.personID)
        this.addGraphEdge(fromPersonObj, toPersonObj, toPersonObj.relationshipName )
        console.log("add edge "+ fromPersonObj.personID + " "+ toPersonObj.personID)
        // Now put this object in the graphlib instance
        this.getPersonRelationships(toPersonObj, currentLevel+1) // Recursion trigger

       }
       //);

    }



    getPersonDetailsFromInvolvedPeopleResponce(){
        
    }
}


class RelationshipLookup{
    constructor(loadSettings){
        this.loadSettings = loadSettings;
    }
    //method to return the string
    getRelationshipName(crmRelationshipTypeID){

    }
}

class StaticRelationshipLookup extends RelationshipLookup{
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
            default: return "Unknown";
        }
    }
}

class Authenticator{
    constructor(loadSettings){
        this.loadSettings = loadSettings;
    }
    //method to return the string
    getToken(crmRelationshipTypeID){

    }
}

class AppAuthenticator extends RelationshipLookup{
    constructor(loadSettings){
        super(loadSettings)
        this.loadSettings = loadSettings;
    }
    //method to return the string
    getToken(){

      return "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSIsImtpZCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSJ9.eyJhdWQiOiJodHRwczovL3VuaWZ5LWNvbW1vbnBvYy5hcGkuY3JtNi5keW5hbWljcy5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC85NWI5MDdjMi03NTJiLTQ4NTAtODhhZC04NjkzOWNlNTIyZjAvIiwiaWF0IjoxNjY5NDY2MDM4LCJuYmYiOjE2Njk0NjYwMzgsImV4cCI6MTY2OTQ2OTkzOCwiYWlvIjoiRTJZQWdyWVRMTXpkS1dMaERzbE1nYk9WMHdFPSIsImFwcGlkIjoiZDg1MzRhNjQtNDFiNS00MjUyLWFmZDctNjRhMDY1ZTdkOWU3IiwiYXBwaWRhY3IiOiIxIiwiaWRwIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvOTViOTA3YzItNzUyYi00ODUwLTg4YWQtODY5MzljZTUyMmYwLyIsIm9pZCI6IjRhOTA1NGU3LTc3NjEtNDNjYi05Y2QwLTVmZGVhZWI2ZTk5NCIsInJoIjoiMC5BV2NBd2dlNWxTdDFVRWlJcllhVG5PVWk4QWNBQUFBQUFBQUF3QUFBQUFBQUFBQm5BQUEuIiwic3ViIjoiNGE5MDU0ZTctNzc2MS00M2NiLTljZDAtNWZkZWFlYjZlOTk0IiwidGlkIjoiOTViOTA3YzItNzUyYi00ODUwLTg4YWQtODY5MzljZTUyMmYwIiwidXRpIjoiMElUSGdPNUFWVUdLZVgwcmd4TUlBUSIsInZlciI6IjEuMCJ9.VMrQ2CwwZ8_4-BKQeFdki6wrIASDumuSHwMyh1np5sz4lUURoZzATGtptfBIMrq-m9VvKdTAlQfaZd2MQPwis0_DsnlSKtWXOR3nTtdimP4AQ1cNu2WgojUTQvNw82LkAu5XPfp7gcmb419-yTdetEelEWF2iagzg21PzptWGBx7pezscJdBvWQLbKaNN-5Y7Cy6fxGm7eW6wmb18rT3RLHeA182VJmomkK-ARHZIJEEPRvdlcLYiU5YA7rRuQUKkUEZn36NU2a_ld9qenOrC0soeamHjRCY45umUbM6HqnDECdhpwmlUJAZF3HIUEoYBX0hTcUS0WIL4EhcxDUTig"
        
    }
}
