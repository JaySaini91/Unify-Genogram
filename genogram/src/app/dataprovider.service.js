export class DataProvider{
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
             urlString = "https://unify-genopoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%279308043U%27)"
        
        req.open("GET", urlString, false); // true will make a sync call.
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        //req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.setRequestHeader("Prefer",'odata.include-annotations="OData.Community.Display.V1.FormattedValue"');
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
        //alert(req.responseText) // Comment in prod
        return req.responseText;

    }

    addGraphNode(personObj){
        var graph = this.loadSettings.graph;
        graph.setNode(personObj.personID, personObj);
    }

    addGraphEdge(sourcePersonObj, targetPersonObj, rel){

        var graph = this.loadSettings.graph;
        graph.setEdge(sourcePersonObj.personID, targetPersonObj.personID, rel);
    }

   
    authenticate(){

    }
}