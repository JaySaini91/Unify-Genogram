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

    callAPI(){
        var req = new XMLHttpRequest();
        req.open("GET", "https://unify-commonpoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%279308043U%27)", false); // true will make a sync call.
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.setRequestHeader("Authorization", "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSIsImtpZCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSJ9.eyJhdWQiOiJodHRwczovL3VuaWZ5LWNvbW1vbnBvYy5hcGkuY3JtNi5keW5hbWljcy5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC85NWI5MDdjMi03NTJiLTQ4NTAtODhhZC04NjkzOWNlNTIyZjAvIiwiaWF0IjoxNjY4MDgzNDA5LCJuYmYiOjE2NjgwODM0MDksImV4cCI6MTY2ODA4NzMwOSwiYWlvIjoiRTJaZ1lEZ2VxOC9semRpU1phTXZjUEw1bVF2ckFBPT0iLCJhcHBpZCI6ImQ4NTM0YTY0LTQxYjUtNDI1Mi1hZmQ3LTY0YTA2NWU3ZDllNyIsImFwcGlkYWNyIjoiMSIsImlkcCI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0Lzk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMC8iLCJvaWQiOiI0YTkwNTRlNy03NzYxLTQzY2ItOWNkMC01ZmRlYWViNmU5OTQiLCJyaCI6IjAuQVdjQXdnZTVsU3QxVUVpSXJZYVRuT1VpOEFjQUFBQUFBQUFBd0FBQUFBQUFBQUJuQUFBLiIsInN1YiI6IjRhOTA1NGU3LTc3NjEtNDNjYi05Y2QwLTVmZGVhZWI2ZTk5NCIsInRpZCI6Ijk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMCIsInV0aSI6Ikw5OTVEdVktemtDSXVOOFlOOEdzQUEiLCJ2ZXIiOiIxLjAifQ.VMTuXWQmzC0szD_zOhjP737lLJhEaEmbHySJfc4BVBgIjuuRqtSR1AsTjU99lLTD3V7egPrP3Ha5u2R_K5rvo5ZgHwODHcngseTXnxRc3vxvA8gDY9UJmoFbUM2ptssq2Fs9iPuHzJ4VdcTMcjDnU80MoJpnag2T8PXQQFfPKTOH2SoitaSJLeuFnr9L7RAvyl1ERpW8nCJDe4Dc2uzdgb8PCK_QOlSM-A4iEPJnNyf6t-aHhnrwmGJsUaIyrmiUhWVTmCbCVy-P7bVEOZT8EoGA4Bfq7ZgDdIcP0JLXoUk88NUONQisWMWbr2vIMfpxGvLzNww6vA4Va9DVZneDIg");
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

        var dataset = this.callAPI();
        this.getPersonDetailsFromResponse(dataset);

        return null;
    }
   

    getPersonDetailsFromResponse(dataset){
        var jsonResponse = JSON.parse(dataset);
        var fullName = jsonResponse.value[0].fullname
        var contactID = jsonResponse.value[0].contactid
        var personID = jsonResponse.value[0].hs_personid; 
       // alert(jsonResponse.value)

    }
}

