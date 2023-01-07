(() => {
  document.addEventListener('DOMContentLoaded', (_) => {

    init();
    
    document.getElementById("data-retrieval-mode").onchange = (e) => {
      const isLiveMode = e.target.checked;
      if (!isLiveMode) {
        console.log('lets query our API');
      }
    }
  });
})();

function reloadDiagram(){
  loadSettings.render.render(loadSettings) 
}

 function getSettings(){
    let settings = new Object();
    settings.mode = "crm";
    settings.edit = "false";
    settings.canvasContainer = myDiagramDiv;
    settings.serviceURL = "";
    settings.level = 2;
    return settings
 }

var SETTING_MODE_CRM = 'crm'
var SETTING_MODE_GRAPH = 'graph'

var initialData = [
      
  /*
  key, the unique ID of the person
  n, the person's name
  s, the person's sex
  m, the person's mother's key
  f, the person's father's key
  ux, the person's wife
  vir, the person's husband
  a, an Array of the attributes or markers that the person has
  */

  // { key: 'Relationship', isGroup: true, isSubGraphExpanded: true, size: "550 500", loc: "50 50" },
  
  // Helen Taskers's parents
  // { key: -6, n: "John Tasker", s: "M", m: 0, f: 0, ux: -5, a: ["E", "S"], pid: "F308117A", rel:"Maternal Grand Father" },
  // { key: -5, n: "Unknown", s: "UF", m: 0, f: 0, vir: -6, pid: "F208117A", rel:"Maternal Grand Mother" }
  
  // { key: 1, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self", group: 'Relationship'},
  // { key: 2, n: "Vincent Benedict", s: "M", m: -1, f: -2, a: ["B", "H", "K"], pid: "9308063E", rel:"Brother", group: 'Relationship' },
  // { key: 3, n: "John Connor", s: "M", m: -3, f: -4, a: ["B", "H", "K"], pid: "9308063E", rel:"Uncle", group: 'Relationship' },
  // { key: -1, n: "Helen Tasker", s: "F", m: 0, f: 0, vir: -2, a: ["A", "S"], pid: "9308062C", rel:"Mother", group: 'Relationship' },
  // { key: -2, n: "John Matrix", s: "M", m: -3, f: -4, ux: -1, a: ["E", "S"], pid: "9308044X", rel:"Father", group: 'Relationship' },
  // { key: -3, n: "Sarah Connor", s: "F", m: 0, f: 0, vir: -4, a: ["A", "S"], pid: "9308118D", rel:"Grand-Mother", group: 'Relationship' },
  // { key: -4, n: "Kyle Reese", s: "M", m: 0, f: 0, ux: -3, a: ["E", "S"], pid: "9308117A", rel:"Grand-Father", group: 'Relationship' },
  
  { key: 'Carer Household', isGroup: true, isSubGraphExpanded: false },
  { key: -5, n: "SMITH, John and Jane", s: "F", m: 0, f: 0, ux: 0, a: ["E", "S"], pid: "8308117A", rel:"Carer", group: 'Carer Household', loc: "0 0"},
  { key: -9, n: "Jennifer Matrix", c: -5, s: "PF", a: ["C", "F", "K"], pid: "9308043U", rel:"Self", group: 'Carer Household', loc: "10 20" },
  { key: -6, n: "Bob Smith", s: "M", c: -5, a: ["E", "S"], pid: "7308117A", rel:"Carer's Son", group: 'Carer Household', loc: "10 40" }, 
  { key: -7, n: "Dennis Menance", s: "M", c: -5,  a: ["A", "S"], pid: "5308117A", rel:"Subject Child", group:'Carer Household', loc: "10 60" },
  { key: -8, n: "Roger Rabbit", s: "M", c: -5,  a: ["A", "S"], pid: "4308117A", rel:"Subject Child", group: 'Carer Household', loc: "10 80" },
  

]

const householdData = [
  { key: -5, n: "SMITH, John and Jane", s: "F", m: 0, f: 0, ux: 0, a: ["E", "S"], pid: "8308117A", rel:"Carer", group: 'Carer Household', loc: "0 0"},
  { key: -9, n: "Jennifer Matrix", c: -5, s: "PF", a: ["C", "F", "K"], pid: "9308043U", rel:"Self", group: 'Carer Household', loc: "10 20" },
  { key: -6, n: "Bob Smith", s: "M", c: -5, a: ["E", "S"], pid: "7308117A", rel:"Carer's Son", group: 'Carer Household', loc: "10 40" }, 
  { key: -7, n: "Dennis Menance", s: "M", c: -5,  a: ["A", "S"], pid: "5308117A", rel:"Subject Child", group:'Carer Household', loc: "10 60" },
  { key: -8, n: "Roger Rabbit", s: "M", c: -5,  a: ["A", "S"], pid: "4308117A", rel:"Subject Child", group: 'Carer Household', loc: "10 80" },
]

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
        this.getPersonRelationships(personObj.contactID, 0); // Current level is sent as 0

        return null;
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

    getPersonRelationships(contactID, currentLevel){
        if (currentLevel >= this.loadSettings.level) // Recursion exit
            return; 
        if (this.loadSettings._person_rel_read_check["contactID"]){
            console.debug("Contact details for = "+ contactID +"have already been retrived, hence exiting");
            return ;
        }

        var relationshipUrlString = "https://unify-commonpoc.api.crm6.dynamics.com/api/data/v9.1/hs_involvedpersons?$filter=(hs_Person/contactid%20eq%20"+contactID+")";

        var dataset = this.callAPI(relationshipUrlString);
        // Check for API response
        this.loadSettings._person_rel_read_check["contactID"] = true ; // This is to mark that the relationship for this person have already been retrived.
        this.parsePersonRelationshipsResponse(dataset, currentLevel);
        return null;


    }

    parsePersonRelationshipsResponse(dataset, currentLevel){
        var jsonResponse = JSON.parse(dataset);
        jsonResponse.value.forEach(rel => {

        console.log (rel._hs_involvementrole_value, rel.hs_name);
        alert(rel._hs_involvementrole_value + rel.hs_name);
        var personObj = new Object();
      
        personObj.fullName = rel.hs_name;
        personObj.relationship_id = rel._hs_involvementrole_value;
        personObj.relationshipName = this.loadSettings.relationshipLookup.getRelationshipName(rel._hs_involvementrole_value);
        personObj.contactID = rel._hs_preferredname_value;
        personObj.personID = jsonResponse.value[0].hs_personid;
        // Now put this object in the graphlib instance

        this.getPersonRelationships(rel._hs_preferredname_value, currentLevel+1) // Recursion trigger

       });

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

      return "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSIsImtpZCI6IjJaUXBKM1VwYmpBWVhZR2FYRUpsOGxWMFRPSSJ9.eyJhdWQiOiJodHRwczovL3VuaWZ5LWNvbW1vbnBvYy5hcGkuY3JtNi5keW5hbWljcy5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC85NWI5MDdjMi03NTJiLTQ4NTAtODhhZC04NjkzOWNlNTIyZjAvIiwiaWF0IjoxNjY5MjAwNjM3LCJuYmYiOjE2NjkyMDA2MzcsImV4cCI6MTY2OTIwNDUzNywiYWlvIjoiRTJaZ1lIQ2UwMVVoNUpmcnEzejJTOVB4bXhhYkFBPT0iLCJhcHBpZCI6ImQ4NTM0YTY0LTQxYjUtNDI1Mi1hZmQ3LTY0YTA2NWU3ZDllNyIsImFwcGlkYWNyIjoiMSIsImlkcCI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0Lzk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMC8iLCJvaWQiOiI0YTkwNTRlNy03NzYxLTQzY2ItOWNkMC01ZmRlYWViNmU5OTQiLCJyaCI6IjAuQVdjQXdnZTVsU3QxVUVpSXJZYVRuT1VpOEFjQUFBQUFBQUFBd0FBQUFBQUFBQUJuQUFBLiIsInN1YiI6IjRhOTA1NGU3LTc3NjEtNDNjYi05Y2QwLTVmZGVhZWI2ZTk5NCIsInRpZCI6Ijk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMCIsInV0aSI6Ik1GMjlicmtZRVVxRms3WlRPNFd5QUEiLCJ2ZXIiOiIxLjAifQ.bl0jGjbgjdiFyjVCdYkYtuxDio1vUf6ZYwU_8Sk9OUcdA3Oa0O_Vzt6quV8KGPIwvBI15SMFfaqXaTtwZlT-qqxcfcck7617L62wd88R8KzTCHuCk_82vIfZq40fR3aPSHkG52xUsbd3UmJRRLUQ_hil0CxHbz1hdc5oCxi0sBB9EPJwQo61xgdbk0OVpklLdfmz5lIENo3qwXsMEUlgqCPxFxTgguUhC6n7HvL5oD_cAyj2uTaziPM-Q0RK1du7uTODcFSgvVL63EkOKfYh3o_QnGg3FFnMhkMKCJuC9YIrfB_NdaAtgzSjbw5va1XP2hcjqTztt130fWbakyGmaQ"
        
    }
}

/**  genogram helper sections **/

function renderGenoDiagramData(transformedDataSet, focusElement){

  setupDiagram(myDiagram, transformedDataSet, focusElement);
}
  
function refreshSetupDiagram() {
  
  setupDiagram(myDiagram, [
    { key: 1, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self" },
    { key: 2, n: "Vincent Benedict", s: "M", m: -1, f: -2, a: ["B", "H", "K"], pid: "9308063E", rel:"Brother" },
    { key: 3, n: "John Connor", s: "M", m: -3, f: -4, a: ["B", "H", "K"], pid: "9308063E", rel:"Uncle" },
    { key: -1, n: "Helen Tasker", s: "F", m: -5, f: -6, vir: -2, a: ["A", "S"], pid: "9308062C", rel:"Mother" },
    { key: -2, n: "John Matrix", s: "M", m: -3, f: -4, ux: -1, a: ["E", "S"], pid: "9308044X", rel:"Father" },
    { key: -3, n: "Sarah Connor", s: "F", m: 0, f: 0, vir: -4, a: ["A", "S"], pid: "9308118D", rel:"Grand-Mother" },
    { key: -4, n: "Kyle Reese", s: "M", m: 0, f: 0, ux: -3, a: ["E", "S"], pid: "9308117A", rel:"Grand-Father" },
    // Helen Taskers's parents
    { key: -6, n: "John Tasker", s: "M", m: 0, f: 0, ux: -5, a: ["E", "S"], pid: "F308117A", rel:"Maternal Grand Father" },
    { key: -5, n: "Unknown", s: "UF", m: 0, f: 0, vir: -6, pid: "F208117A", rel:"Maternal Grand Mother" }
  ], 1)

  return;
}
  
function changeColor(e, obj) {
  diagram.commit(function(d) {
    // get the context menu that holds the button that was clicked
    var contextmenu = obj.part;
    // get the node data to which the Node is data bound
    var nodedata = contextmenu.data;
    // compute the next color for the node
    var newcolor = "lightblue";
    switch (nodedata.color) {
      case "lightblue": newcolor = "lightgreen"; break;
      case "lightgreen": newcolor = "lightyellow"; break;
      case "lightyellow": newcolor = "orange"; break;
      case "orange": newcolor = "lightblue"; break;
    }
    // modify the node data
    // this evaluates data Bindings and records changes in the UndoManager
    d.model.set(nodedata, "color", newcolor);
  }, "changed color");
}
  
function initHouseHold() {
  
  // Since 2.2 you can also author concise templates with method chaining instead of GraphObject.make
  // For details, see https://gojs.net/latest/intro/buildingObjects.html
  const $ = go.GraphObject.make;

  xxDiagram =
    $(go.Diagram, "xxDiagramDiv",
      {
        initialAutoScale: go.Diagram.Uniform,
        "undoManager.isEnabled": true,
        // when a node is selected, draw a big yellow circle behind it
        nodeSelectionAdornmentTemplate:
            $(go.Adornment, "Auto",
              { layerName: "Grid" },  // the predefined layer that is behind everything else
              $(go.Shape, "Circle", { fill: "#c1cee3", stroke: null }),
              $(go.Placeholder, { margin: 2 },
                new go.Binding("padding", "isSubGraphExpanded",
                function(exp) { return exp ? 10 : 0; } ).ofObject()
                
                ),
            ),
        layout:  // use a custom layout, defined below
           $(GenogramLayout, { direction: 90, layerSpacing: 60, columnSpacing: 10 }),
      });


    // determine the color for each attribute shape
    function attrFill(a) {
      switch (a) {
        case "A": return "#00af54"; // green
        case "B": return "#f27935"; // orange
        case "C": return "#d4071c"; // red
        case "D": return "#70bdc2"; // cyan
        case "E": return "#fcf384"; // gold
        case "F": return "#e69aaf"; // pink
        case "G": return "#08488f"; // blue
        case "H": return "#866310"; // brown
        case "I": return "#9270c2"; // purple
        case "J": return "#a3cf62"; // chartreuse
        case "K": return "#91a4c2"; // lightgray bluish
        case "L": return "#af70c2"; // magenta
        case "S": return "#d4071c"; // red
        default: return "transparent";
      }
    }
  
    // determine the geometry for each attribute shape in a male;
    // except for the slash these are all squares at each of the four corners of the overall square
    const tlsq = go.Geometry.parse("F M1 1 l19 0 0 19 -19 0z");
    const trsq = go.Geometry.parse("F M20 1 l19 0 0 19 -19 0z");
    const brsq = go.Geometry.parse("F M20 20 l19 0 0 19 -19 0z");
    const blsq = go.Geometry.parse("F M1 20 l19 0 0 19 -19 0z");
    const slash = go.Geometry.parse("F M38 0 L40 0 40 2 2 40 0 40 0 38z");
    function maleGeometry(a) {
      switch (a) {
        case "A": return tlsq;
        case "B": return tlsq;
        case "C": return tlsq;
        case "D": return trsq;
        case "E": return trsq;
        case "F": return trsq;
        case "G": return brsq;
        case "H": return brsq;
        case "I": return brsq;
        case "J": return blsq;
        case "K": return blsq;
        case "L": return blsq;
        case "S": return slash;
        default: return tlsq;
      }
    }
  
    // determine the geometry for each attribute shape in a female;
    // except for the slash these are all pie shapes at each of the four quadrants of the overall circle
    const tlarc = go.Geometry.parse("F M20 20 B 180 90 20 20 19 19 z");
    const trarc = go.Geometry.parse("F M20 20 B 270 90 20 20 19 19 z");
    const brarc = go.Geometry.parse("F M20 20 B 0 90 20 20 19 19 z");
    const blarc = go.Geometry.parse("F M20 20 B 90 90 20 20 19 19 z");
    function femaleGeometry(a) {
      switch (a) {
        case "A": return tlarc;
        case "B": return tlarc;
        case "C": return tlarc;
        case "D": return trarc;
        case "E": return trarc;
        case "F": return trarc;
        case "G": return brarc;
        case "H": return brarc;
        case "I": return brarc;
        case "J": return blarc;
        case "K": return blarc;
        case "L": return blarc;
        case "S": return slash;
        default: return tlarc;
      }
    }
  
  
    // two different node templates, one for each sex,
    // named by the category value in the node data object
    xxDiagram.nodeTemplateMap.add("M",  // male
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Square",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#919191", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall square
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", maleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
          new go.Binding("text", "n")),
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
            new go.Binding("text", "rel")),
           { click: onclickOfNode }
      ));
  
      xxDiagram.nodeTemplate =
      $(go.Node, "Auto",
        new go.Binding("location", "loc", go.Point.parse),
        $(go.Shape, "Ellipse", { fill: "white" }),
        $(go.TextBlock,
          new go.Binding("text", "key"))
      );

      xxDiagram.groupTemplate =
      $(go.Group, "Vertical",
        //$(go.Shape, "RoundedRectangle", { fill: 'white' }),

        $(go.Panel, "Table",
          // $(go.Shape, "RoundedRectangle",  // surrounds the Placeholder
          //   { parameter1: 14,
          //     fill: "rgba(128,128,128,0.33)" }),
          { margin: 0.5 },  // avoid overlapping border with table contents
          $(go.RowColumnDefinition, { row: 0, background: "grey" }),  // header is white
          $("SubGraphExpanderButton", { row: 0, column: 2, margin: 15 }),
          $(go.TextBlock,     // group title near top, next to button
            { font: "Bold 12pt Sans-Serif", margin: new go.Margin(0, 0, 0, 15) },
            new go.Binding("text", "key")
          ),
          $(go.Placeholder,     // represents area for all member parts
            { row: 1, columnSpan: 2, padding: 10, alignment: go.Spot.TopLeft },
            //{ padding: new go.Margin(0, 10), background: "white" }
          )
          // $(go.Placeholder,  // becomes zero-sized when Group.isSubGraphExpanded is false
          //   { row: 1, columnSpan: 2, padding: 10, alignment: go.Spot.TopLeft },
          //   new go.Binding("padding", "isSubGraphExpanded",
          //                function(exp) { return exp ? 10 : 0; } ).ofObject()
          // )
        ),
        
    
      );

      xxDiagram.nodeTemplateMap.add("F",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(255,255,255,0.5)" },
          new go.Binding("text", "n")),
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
            new go.Binding("text", "rel")),
           { click: onclickOfNode }
      ));
  
      xxDiagram.nodeTemplateMap.add("PF",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(200,255,255,0.5)" },
          new go.Binding("text", "n")),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
          new go.Binding("text", "rel")),        
        { click: onclickOfNode },
        {
            contextMenu:     // define a context menu for each node
              $("ContextMenu",  // that has one button
                $("ContextMenuButton",
                  {
                    "ButtonBorder.fill": "white",
                    "_buttonFillOver": "skyblue"
                  },
                  $(go.TextBlock, "Reload"),
                  { click: reloadDiagram })
                // more ContextMenuButtons would go here
              )  // end Adornment
        }
      ));
  
      // Template for unknown
      xxDiagram.nodeTemplateMap.add("UF",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(200,255,255,0.5)" },
          new go.Binding("text", "n")),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
          new go.Binding("text", "rel")),        
        { click: onclickOfNode },
        {
            contextMenu:     // define a context menu for each node
              $("ContextMenu",  // that has one button
                $("ContextMenuButton",
                  {
                    "ButtonBorder.fill": "white",
                    "_buttonFillOver": "skyblue"
                  },
                  $(go.TextBlock, "Search and Link"),
                  { click: reloadDiagram })
                // more ContextMenuButtons would go here
              )  // end Adornment
        }
      ));
  
      
  
    // the representation of each label node -- nothing shows on a Marriage Link
    xxDiagram.nodeTemplateMap.add("LinkLabel",
      $(go.Node, { selectable: false, width: 1, height: 1, fromEndSegmentLength: 20 }));
  
  
      xxDiagram.linkTemplate =  // for parent-child relationships
      $(go.Link,
        {
          routing: go.Link.Orthogonal, corner: 5,
          layerName: "Background", selectable: false,
        },
        $(go.Shape, { stroke: "#424242", strokeWidth: 2 })
      );
  
      xxDiagram.linkTemplateMap.add("Marriage",  // for marriage relationships
      $(go.Link,
        { selectable: false, layerName: "Background" },
        $(go.Shape, { strokeWidth: 2.5, stroke: "#5d8cc1" /* blue */ })
      ));

      xxDiagram.linkTemplateMap.add("Carer",  // for marriage relationships
      $(go.Link,
        { selectable: false, layerName: "Background" },
        $(go.Shape, { strokeWidth: 2.5, stroke: "#ff0000" /* red */ })
      ));
      
  
  
    // n: name, s: sex, m: mother, f: father, ux: wife, vir: husband, a: attributes/markers
  setupDiagram(xxDiagram, householdData,
    1 /* focus on this person */);

}
  
function initGenogram() {
  
  // Since 2.2 you can also author concise templates with method chaining instead of GraphObject.make
  // For details, see https://gojs.net/latest/intro/buildingObjects.html
  const $ = go.GraphObject.make;

  myDiagram =
    $(go.Diagram, "myDiagramDiv",
      {
        initialAutoScale: go.Diagram.Uniform,
        "undoManager.isEnabled": true,
        // when a node is selected, draw a big yellow circle behind it
        nodeSelectionAdornmentTemplate:
            $(go.Adornment, "Auto",
              { layerName: "Grid" },  // the predefined layer that is behind everything else
              $(go.Shape, "Circle", { fill: "#c1cee3", stroke: null }),
              $(go.Placeholder, { margin: 2 },
                new go.Binding("padding", "isSubGraphExpanded",
                function(exp) { return exp ? 10 : 0; } ).ofObject()
                
                ),
            ),
        layout:  // use a custom layout, defined below
           $(GenogramLayout, { direction: 90, layerSpacing: 60, columnSpacing: 10 }),
      });


    // determine the color for each attribute shape
    function attrFill(a) {
      switch (a) {
        case "A": return "#00af54"; // green
        case "B": return "#f27935"; // orange
        case "C": return "#d4071c"; // red
        case "D": return "#70bdc2"; // cyan
        case "E": return "#fcf384"; // gold
        case "F": return "#e69aaf"; // pink
        case "G": return "#08488f"; // blue
        case "H": return "#866310"; // brown
        case "I": return "#9270c2"; // purple
        case "J": return "#a3cf62"; // chartreuse
        case "K": return "#91a4c2"; // lightgray bluish
        case "L": return "#af70c2"; // magenta
        case "S": return "#d4071c"; // red
        default: return "transparent";
      }
    }
  
    // determine the geometry for each attribute shape in a male;
    // except for the slash these are all squares at each of the four corners of the overall square
    const tlsq = go.Geometry.parse("F M1 1 l19 0 0 19 -19 0z");
    const trsq = go.Geometry.parse("F M20 1 l19 0 0 19 -19 0z");
    const brsq = go.Geometry.parse("F M20 20 l19 0 0 19 -19 0z");
    const blsq = go.Geometry.parse("F M1 20 l19 0 0 19 -19 0z");
    const slash = go.Geometry.parse("F M38 0 L40 0 40 2 2 40 0 40 0 38z");
    function maleGeometry(a) {
      switch (a) {
        case "A": return tlsq;
        case "B": return tlsq;
        case "C": return tlsq;
        case "D": return trsq;
        case "E": return trsq;
        case "F": return trsq;
        case "G": return brsq;
        case "H": return brsq;
        case "I": return brsq;
        case "J": return blsq;
        case "K": return blsq;
        case "L": return blsq;
        case "S": return slash;
        default: return tlsq;
      }
    }
  
    // determine the geometry for each attribute shape in a female;
    // except for the slash these are all pie shapes at each of the four quadrants of the overall circle
    const tlarc = go.Geometry.parse("F M20 20 B 180 90 20 20 19 19 z");
    const trarc = go.Geometry.parse("F M20 20 B 270 90 20 20 19 19 z");
    const brarc = go.Geometry.parse("F M20 20 B 0 90 20 20 19 19 z");
    const blarc = go.Geometry.parse("F M20 20 B 90 90 20 20 19 19 z");
    function femaleGeometry(a) {
      switch (a) {
        case "A": return tlarc;
        case "B": return tlarc;
        case "C": return tlarc;
        case "D": return trarc;
        case "E": return trarc;
        case "F": return trarc;
        case "G": return brarc;
        case "H": return brarc;
        case "I": return brarc;
        case "J": return blarc;
        case "K": return blarc;
        case "L": return blarc;
        case "S": return slash;
        default: return tlarc;
      }
    }
  
  
    // two different node templates, one for each sex,
    // named by the category value in the node data object
    myDiagram.nodeTemplateMap.add("M",  // male
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Square",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#919191", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall square
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", maleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
          new go.Binding("text", "n")),
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
            new go.Binding("text", "rel")),
           { click: onclickOfNode }
      ));
  
    myDiagram.nodeTemplate =
      $(go.Node, "Auto",
        new go.Binding("location", "loc", go.Point.parse),
        $(go.Shape, "Ellipse", { fill: "white" }),
        $(go.TextBlock,
          new go.Binding("text", "key"))
      );

    myDiagram.groupTemplate =
      $(go.Group, "Vertical",
        new go.Binding("location", "loc", go.Point.parse),
        // $(go.Shape,  // using a Shape instead of a Placeholder
        //   { 
        //     name: "PH",
        //     fill: "lightyellow" 
        //   },
        //   new go.Binding("desiredSize", "size", go.Size.parse)
        // ),
        $(go.Panel, "Table",
          // $(go.Shape, "RoundedRectangle",  // surrounds the Placeholder
          //   { parameter1: 14,
          //     fill: "rgba(128,128,128,0.33)" }),
          { margin: 0.5 },  // avoid overlapping border with table contents
          $(go.RowColumnDefinition, { row: 0, background: "grey" }),  // header is white
          $("SubGraphExpanderButton", { row: 0, column: 2, margin: 15 }),
          $(go.TextBlock,     // group title near top, next to button
            { font: "Bold 12pt Sans-Serif", margin: new go.Margin(0, 0, 0, 15) },
            new go.Binding("text", "key")
          ),
          $(go.Placeholder,     // represents area for all member parts
            { row: 1, columnSpan: 2, padding: 10, alignment: go.Spot.TopLeft },
            //{ padding: new go.Margin(0, 10), background: "white" }
          )
          // $(go.Placeholder,  // becomes zero-sized when Group.isSubGraphExpanded is false
          //   { row: 1, columnSpan: 2, padding: 10, alignment: go.Spot.TopLeft },
          //   new go.Binding("padding", "isSubGraphExpanded",
          //                function(exp) { return exp ? 10 : 0; } ).ofObject()
          // )
        ),
        
    
      );

    myDiagram.nodeTemplateMap.add("F",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(255,255,255,0.5)" },
          new go.Binding("text", "n")),
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
            new go.Binding("text", "rel")),
           { click: onclickOfNode }
      ));
  
      myDiagram.nodeTemplateMap.add("PF",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(200,255,255,0.5)" },
          new go.Binding("text", "n")),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
          new go.Binding("text", "rel")),        
        { click: onclickOfNode },
        {
            contextMenu:     // define a context menu for each node
              $("ContextMenu",  // that has one button
                $("ContextMenuButton",
                  {
                    "ButtonBorder.fill": "white",
                    "_buttonFillOver": "skyblue"
                  },
                  $(go.TextBlock, "Reload"),
                  { click: reloadDiagram })
                // more ContextMenuButtons would go here
              )  // end Adornment
        }
      ));
  
      // Template for unknown
      myDiagram.nodeTemplateMap.add("UF",  // female
      $(go.Node, "Vertical",
        { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
        new go.Binding("opacity", "hide", h => h ? 0 : 1),
        new go.Binding("pickable", "hide", h => !h),
        $(go.Panel,
          { name: "ICON" },
          $(go.Shape, "Circle",
            { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
          $(go.Panel,
            { // for each attribute show a Shape at a particular place in the overall circle
              itemTemplate:
                $(go.Panel,
                  $(go.Shape,
                    { stroke: null, strokeWidth: 0 },
                    new go.Binding("fill", "", attrFill),
                    new go.Binding("geometry", "", femaleGeometry))
                ),
              margin: 1
            },
            new go.Binding("itemArray", "a")
          )
        ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(200,255,255,0.5)" },
          new go.Binding("text", "n")),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(100,255,255,0.5)" },
          new go.Binding("text", "rel")),        
        { click: onclickOfNode },
        {
            contextMenu:     // define a context menu for each node
              $("ContextMenu",  // that has one button
                $("ContextMenuButton",
                  {
                    "ButtonBorder.fill": "white",
                    "_buttonFillOver": "skyblue"
                  },
                  $(go.TextBlock, "Search and Link"),
                  { click: reloadDiagram })
                // more ContextMenuButtons would go here
              )  // end Adornment
        }
      ));
  
      
  
    // the representation of each label node -- nothing shows on a Marriage Link
    myDiagram.nodeTemplateMap.add("LinkLabel",
      $(go.Node, { selectable: false, width: 1, height: 1, fromEndSegmentLength: 20 }));
  
  
    myDiagram.linkTemplate =  // for parent-child relationships
      $(go.Link,
        {
          routing: go.Link.Orthogonal, corner: 5,
          layerName: "Background", selectable: false,
        },
        $(go.Shape, { stroke: "#424242", strokeWidth: 2 })
      );
  
    myDiagram.linkTemplateMap.add("Marriage",  // for marriage relationships
      $(go.Link,
        { selectable: false, layerName: "Background" },
        $(go.Shape, { strokeWidth: 2.5, stroke: "#5d8cc1" /* blue */ })
      ));

    myDiagram.linkTemplateMap.add("Carer",  // for marriage relationships
      $(go.Link,
        { selectable: false, layerName: "Background" },
        $(go.Shape, { strokeWidth: 2.5, stroke: "#ff0000" /* red */ })
      ));
  
    // n: name, s: sex, m: mother, f: father, ux: wife, vir: husband, a: attributes/markers
  setupDiagram(myDiagram, initialData,
    1 /* focus on this person */);

}
  
  
  
  // create and initialize the Diagram.model given an array of node data representing people
  function setupDiagram(diagram, array, focusId) {
    diagram.model =
      new go.GraphLinksModel(
        { // declare support for link label nodes
          linkLabelKeysProperty: "labelKeys",
          // this property determines which template is used
          nodeCategoryProperty: "s",
          // if a node data object is copied, copy its data.a Array
          copiesArrays: true,
          // create all of the nodes for people
          nodeDataArray: array
        });
    setupMarriages(diagram);
    setupParents(diagram);
    setupCarers(diagram);
  
    const node = diagram.findNodeForKey(focusId);
    if (node !== null) {
      diagram.select(node);
      node.elt(0).stroke = go.Brush.randomColor(); // Did not work
      node.elt(0).fill = go.Brush.randomColor(); // Did not work
    }
  }

  function setupCarers(diagram) {
    const model = diagram.model;
    const nodeDataArray = model.nodeDataArray;

    for (let i = 0; i < nodeDataArray.length; i++) {
      const data = nodeDataArray[i];
      const key = data.key;
      let uxs = data.ux;
      if (data.c !== null && data.c !== undefined) {
        const carerKey = data.c;
        const mlab = { s: "LinkLabel" };
        model.addNodeData(mlab);
        const mdata = { from: key, to: carerKey, category: 'Carer' };
        model.addLinkData(mdata);
      }
    }
  }
  
  function findLink(diagram, a, b) {
    const nodeA = diagram.findNodeForKey(a);
    const nodeB = diagram.findNodeForKey(b);
    if (nodeA !== null && nodeB !== null) {
      const it = nodeA.findLinksBetween(nodeB);  // in either direction
      console.log(it);
      while (it.next()) {
        console.log(it);
        const link = it.value;
        // Link.data.category === "Marriage" means it's a marriage relationship
        return link;
      }
    }
    return null;
  }

  function findMarriage(diagram, a, b) {  // A and B are node keys
    const nodeA = diagram.findNodeForKey(a);
    const nodeB = diagram.findNodeForKey(b);
    if (nodeA !== null && nodeB !== null) {
      const it = nodeA.findLinksBetween(nodeB);  // in either direction
      while (it.next()) {
        const link = it.value;
        // Link.data.category === "Marriage" means it's a marriage relationship
        if (link.data !== null && link.data.category === "Marriage") return link;
      }
    }
    return null;
  }
  
  // now process the node data to determine marriages
  function setupMarriages(diagram) {
    const model = diagram.model;
    const nodeDataArray = model.nodeDataArray;
    for (let i = 0; i < nodeDataArray.length; i++) {
      const data = nodeDataArray[i];
      const key = data.key;
      let uxs = data.ux;
      if (uxs !== undefined) {
        if (typeof uxs === "number") uxs = [uxs];
        for (let j = 0; j < uxs.length; j++) {
          const wife = uxs[j];
          const wdata = model.findNodeDataForKey(wife);
          if (key === wife || !wdata || wdata.s !== "F") {
            console.log("cannot create Marriage relationship with self or unknown person " + wife);
            continue;
          }
          const link = findMarriage(diagram, key, wife);
          if (link === null) {
            // add a label node for the marriage link
            const mlab = { s: "LinkLabel" };
            model.addNodeData(mlab);
            // add the marriage link itself, also referring to the label node
            const mdata = { from: key, to: wife, labelKeys: [mlab.key], category: "Marriage" };
            model.addLinkData(mdata);
          }
        }
      }
      let virs = data.vir;
      if (virs !== undefined) {
        if (typeof virs === "number") virs = [virs];
        for (let j = 0; j < virs.length; j++) {
          const husband = virs[j];
          const hdata = model.findNodeDataForKey(husband);
          if (key === husband || !hdata || hdata.s !== "M") {
            console.log("cannot create Marriage relationship with self or unknown person " + husband);
            continue;
          }
          const link = findMarriage(diagram, key, husband);
          if (link === null) {
            // add a label node for the marriage link
            const mlab = { s: "LinkLabel" };
            model.addNodeData(mlab);
            // add the marriage link itself, also referring to the label node
            const mdata = { from: key, to: husband, labelKeys: [mlab.key], category: "Marriage" };
            model.addLinkData(mdata);
          }
        }
      }
    }
  }
  
  // process parent-child relationships once all marriages are known
  function setupParents(diagram) {
    const model = diagram.model;
    const nodeDataArray = model.nodeDataArray;
    for (let i = 0; i < nodeDataArray.length; i++) {
      const data = nodeDataArray[i];
      const key = data.key;
      const mother = data.m;
      const father = data.f;
      // console.log(`mother:  ${mother} | father: ${father}`);
      if (mother !== undefined && father !== undefined) {
        const link = findMarriage(diagram, mother, father);
        if (link === null && mother === 0 && father === 0) {
          // or warn no known mother or no known father or no known marriage between them
          console.log("unknown marriage: " + mother + " & " + father);
          continue;
        } 
        // else if (mother !== 0 && father === 0) {
        //   const motherNode = nodeDataArray.find(nda => nda.key === mother);
        //   console.log(motherNode);
        //   const mdata = findLink(diagram, data.key, motherNode.key);
        //   const mlabkey = mdata.labelKeys[0];
        //   const cdata = { from: mlabkey, to: key };
        //   myDiagram.model.addLinkData(cdata);
        //   continue;
        // }

        // If there is no marriage between mother and father how will the link show?
        const mdata = link.data;
        if (mdata.labelKeys === undefined || mdata.labelKeys[0] === undefined) continue;
        const mlabkey = mdata.labelKeys[0];
        const cdata = { from: mlabkey, to: key };
        myDiagram.model.addLinkData(cdata);
      }
    }
  }

  
  
  // A custom layout that shows the two families related to a person's parents
  class GenogramLayout extends go.LayeredDigraphLayout {
    constructor() {
      super();
      this.initializeOption = go.LayeredDigraphLayout.InitDepthFirstIn;
      this.spouseSpacing = 30;  // minimum space between spouses
    }
  
    makeNetwork(coll) {
      // generate LayoutEdges for each parent-child Link
      const net = this.createNetwork();
      if (coll instanceof go.Diagram) {
        this.add(net, coll.nodes, true);
        this.add(net, coll.links, true);
      } else if (coll instanceof go.Group) {
        this.add(net, coll.memberParts, false);
      } else if (coll.iterator) {
        this.add(net, coll.iterator, false);
      }
      return net;
    }
  
    // internal method for creating LayeredDigraphNetwork where husband/wife pairs are represented
    // by a single LayeredDigraphVertex corresponding to the label Node on the marriage Link
    add(net, coll, nonmemberonly) {
      const horiz = this.direction == 0.0 || this.direction == 180.0;
      const multiSpousePeople = new go.Set();
      // consider all Nodes in the given collection
      const it = coll.iterator;
      while (it.next()) {
        const node = it.value;
        if (!(node instanceof go.Node)) continue;
        if (!node.isLayoutPositioned || !node.isVisible()) continue;
        if (nonmemberonly && node.containingGroup !== null) continue;
        // if it's an unmarried Node, or if it's a Link Label Node, create a LayoutVertex for it
        if (node.isLinkLabel) {
          // get marriage Link
          const link = node.labeledLink;
          const spouseA = link.fromNode;
          const spouseB = link.toNode;
          // create vertex representing both husband and wife
          const vertex = net.addNode(node);
          // now define the vertex size to be big enough to hold both spouses
          if (horiz) {
            vertex.height = spouseA.actualBounds.height + this.spouseSpacing + spouseB.actualBounds.height;
            vertex.width = Math.max(spouseA.actualBounds.width, spouseB.actualBounds.width);
            vertex.focus = new go.Point(vertex.width / 2, spouseA.actualBounds.height + this.spouseSpacing / 2);
          } else {
            vertex.width = spouseA.actualBounds.width + this.spouseSpacing + spouseB.actualBounds.width;
            vertex.height = Math.max(spouseA.actualBounds.height, spouseB.actualBounds.height);
            vertex.focus = new go.Point(spouseA.actualBounds.width + this.spouseSpacing / 2, vertex.height / 2);
          }
        } else {
          // don't add a vertex for any married person!
          // instead, code above adds label node for marriage link
          // assume a marriage Link has a label Node
          let marriages = 0;
          node.linksConnected.each(l => {
            if (l.isLabeledLink) marriages++;
          });
          if (marriages === 0) {
            net.addNode(node);
          } else if (marriages > 1) {
            multiSpousePeople.add(node);
          }
        }
      }
      // now do all Links
      it.reset();
      while (it.next()) {
        const link = it.value;
        if (!(link instanceof go.Link)) continue;
        if (!link.isLayoutPositioned || !link.isVisible()) continue;
        if (nonmemberonly && link.containingGroup !== null) continue;
        // if it's a parent-child link, add a LayoutEdge for it
        if (!link.isLabeledLink) {
          const parent = net.findVertex(link.fromNode);  // should be a label node
          const child = net.findVertex(link.toNode);
          if (child !== null) {  // an unmarried child
            net.linkVertexes(parent, child, link);
          } else {  // a married child
            link.toNode.linksConnected.each(l => {
              if (!l.isLabeledLink) return;  // if it has no label node, it's a parent-child link
              // found the Marriage Link, now get its label Node
              const mlab = l.labelNodes.first();
              // parent-child link should connect with the label node,
              // so the LayoutEdge should connect with the LayoutVertex representing the label node
              const mlabvert = net.findVertex(mlab);
              if (mlabvert !== null) {
                net.linkVertexes(parent, mlabvert, link);
              }
            });
          }
        }
      }
  
      while (multiSpousePeople.count > 0) {
        // find all collections of people that are indirectly married to each other
        const node = multiSpousePeople.first();
        const cohort = new go.Set();
        this.extendCohort(cohort, node);
        // then encourage them all to be the same generation by connecting them all with a common vertex
        const dummyvert = net.createVertex();
        net.addVertex(dummyvert);
        const marriages = new go.Set();
        cohort.each(n => {
          n.linksConnected.each(l => {
            marriages.add(l);
          })
        });
        marriages.each(link => {
          // find the vertex for the marriage link (i.e. for the label node)
          const mlab = link.labelNodes.first()
          const v = net.findVertex(mlab);
          if (v !== null) {
            net.linkVertexes(dummyvert, v, null);
          }
        });
        // done with these people, now see if there are any other multiple-married people
        multiSpousePeople.removeAll(cohort);
      }
    }
  
    // collect all of the people indirectly married with a person
    extendCohort(coll, node) {
      if (coll.has(node)) return;
      coll.add(node);
      node.linksConnected.each(l => {
        if (l.isLabeledLink) {  // if it's a marriage link, continue with both spouses
          this.extendCohort(coll, l.fromNode);
          this.extendCohort(coll, l.toNode);
        }
      });
    }
  
    assignLayers() {
      super.assignLayers();
      const horiz = this.direction == 0.0 || this.direction == 180.0;
      // for every vertex, record the maximum vertex width or height for the vertex's layer
      const maxsizes = [];
      this.network.vertexes.each(v => {
        const lay = v.layer;
        let max = maxsizes[lay];
        if (max === undefined) max = 0;
        const sz = (horiz ? v.width : v.height);
        if (sz > max) maxsizes[lay] = sz;
      });
      // now make sure every vertex has the maximum width or height according to which layer it is in,
      // and aligned on the left (if horizontal) or the top (if vertical)
      this.network.vertexes.each(v => {
        const lay = v.layer;
        const max = maxsizes[lay];
        if (horiz) {
          v.focus = new go.Point(0, v.height / 2);
          v.width = max;
        } else {
          v.focus = new go.Point(v.width / 2, 0);
          v.height = max;
        }
      });
      // from now on, the LayeredDigraphLayout will think that the Node is bigger than it really is
      // (other than the ones that are the widest or tallest in their respective layer).
    }
  
    commitNodes() {
      super.commitNodes();
      const horiz = this.direction == 0.0 || this.direction == 180.0;
      // position regular nodes
      this.network.vertexes.each(v => {
        if (v.node !== null && !v.node.isLinkLabel) {
          v.node.moveTo(v.x, v.y);
        }
      });
      // position the spouses of each marriage vertex
      this.network.vertexes.each(v => {
        if (v.node === null) return;
        if (!v.node.isLinkLabel) return;
        const labnode = v.node;
        const lablink = labnode.labeledLink;
        // In case the spouses are not actually moved, we need to have the marriage link
        // position the label node, because LayoutVertex.commit() was called above on these vertexes.
        // Alternatively we could override LayoutVetex.commit to be a no-op for label node vertexes.
        lablink.invalidateRoute();
        let spouseA = lablink.fromNode;
        let spouseB = lablink.toNode;
        if (spouseA.opacity > 0 && spouseB.opacity > 0) {
          // prefer fathers on the left, mothers on the right
          if (spouseA.data.s === "F") {  // sex is female
            const temp = spouseA;
            spouseA = spouseB;
            spouseB = temp;
          }
          // see if the parents are on the desired sides, to avoid a link crossing
          const aParentsNode = this.findParentsMarriageLabelNode(spouseA);
          const bParentsNode = this.findParentsMarriageLabelNode(spouseB);
          if (aParentsNode !== null && bParentsNode !== null &&
            (horiz
              ? aParentsNode.position.x > bParentsNode.position.x
              : aParentsNode.position.y > bParentsNode.position.y)) {
            // swap the spouses
            const temp = spouseA;
            spouseA = spouseB;
            spouseB = temp;
          }
          spouseA.moveTo(v.x, v.y);
          if (horiz) {
            spouseB.moveTo(v.x, v.y + spouseA.actualBounds.height + this.spouseSpacing);
          } else {
            spouseB.moveTo(v.x + spouseA.actualBounds.width + this.spouseSpacing, v.y);
          }
        } else if (spouseA.opacity === 0) {
          const pos = horiz
            ? new go.Point(v.x, v.centerY - spouseB.actualBounds.height / 2)
            : new go.Point(v.centerX - spouseB.actualBounds.width / 2, v.y);
          spouseB.move(pos);
          if (horiz) pos.y++; else pos.x++;
          spouseA.move(pos);
        } else if (spouseB.opacity === 0) {
          const pos = horiz
            ? new go.Point(v.x, v.centerY - spouseA.actualBounds.height / 2)
            : new go.Point(v.centerX - spouseA.actualBounds.width / 2, v.y);
          spouseA.move(pos);
          if (horiz) pos.y++; else pos.x++;
          spouseB.move(pos);
        }
        lablink.ensureBounds();
      });
      // position only-child nodes to be under the marriage label node
      this.network.vertexes.each(v => {
        if (v.node === null || v.node.linksConnected.count > 1) return;
        const mnode = this.findParentsMarriageLabelNode(v.node);
        if (mnode !== null && mnode.linksConnected.count === 1) {  // if only one child
          const mvert = this.network.findVertex(mnode);
          const newbnds = v.node.actualBounds.copy();
          if (horiz) {
            newbnds.y = mvert.centerY - v.node.actualBounds.height / 2;
          } else {
            newbnds.x = mvert.centerX - v.node.actualBounds.width / 2;
          }
          // see if there's any empty space at the horizontal mid-point in that layer
          const overlaps = this.diagram.findObjectsIn(newbnds, x => x.part, p => p !== v.node, true);
          if (overlaps.count === 0) {
            v.node.move(newbnds.position);
          }
        }
      });
    }
  
    findParentsMarriageLabelNode(node) {
      const it = node.findNodesInto();
      while (it.next()) {
        const n = it.value;
        if (n.isLinkLabel) return n;
      }
      return null;
    }
  }
  
  function printDiagram() {
    console.log("print diagram called")
    myDiagram.makeImageData({
      scale: 1.5,
      size: new go.Size(100, 100)
    });
  }
  
  function makeJPEG() {
    var jpegImage = myDiagram.makeImage({
      scale: 1,
      background: "#3d76d3",
      type: "image/jpeg"
    });
    PrintContent(jpegImage);
  }
  
  function PrintContent(jpegImage) {
    var printWindow = window.open('', '', 'height=200,width=400');
    printWindow.document.write('<html><head><title>DIV Contents</title>');
    printWindow.document.write('</head><body >');
    printWindow.document.write(jpegImage);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  }
  
  function onclickOfNode(e, obj) { 
    //alert("Clicked on " + obj.part.data.pid);
    fld_pid.value = obj.part.data.pid;
    fld_rel.value = obj.part.data.rel;
    fld_name.value = obj.part.data.n;
    fld_gender.value = obj.part.data.s;
  } 
  
async function init() {
  var entityID = window.parent.Xrm.Page.data.entity.getId().replace(/[{}]/g, "").toLowerCase();
  const contact = await parent.Xrm.WebApi.retrieveRecord('contact', entityID).then((result) => {
    return result;
  });

    console.log(contact);
    var personID = contact['hs_personid'];
    
    var requestOptions = {
      method: 'GET',
      //redirect: 'follow'
      //mode: 'no-cors'
    };
    
    var rawResponse = await fetch(`https://ca-app-dev05-webapi-v1.azurewebsites.net/api/v1/genogram/${personID}/analytics`, requestOptions)
     .then(function(response) {
        if (!response.ok) {
          throw Error(response.statusText);
        }
        return response;
      }).catch(function(error) {
          console.log(error);
      });

    const content = await rawResponse.json();
    parseContent(content, personID);

    loadSettings = getSettings();
    //var g = new Graph();
    let relationshipLookUp = new StaticRelationshipLookup(loadSettings);
    let authenticator = new AppAuthenticator(loadSettings);
    loadSettings.authenticator = authenticator;
    loadSettings.relationshipLookup  = relationshipLookUp;
    loadSettings._person_rel_read_check = new Object();
    loadSettings.personID = personID;
    initGenogram();
    // initHouseHold();
    let genogramRenderer = new GenogramRenderer(loadSettings);
    loadSettings.render = genogramRenderer; 
 }

 let k = 1;
 function parseContent(content, personId) {
    determineParents(content, personId, true);
    let firstLevel = content.detail.filter(d => d.xlevel == 1);
    console.log(firstLevel);
    firstLevel.forEach(fl => {
      let personID = fl.toPersonID;
      console.log('determining parents for: ' + personID);
      determineParents(content, personID, false);
    });

    // let secondLevel = content.detail.filter(d => d.xlevel == 2);
    // secondLevel.forEach(fl => {
    //   let personID = fl.toPersonID;
    //   console.log('determining parents for: ' + personID);
    //   determineParents(content, personID, false);
    // });

 }

 function determineParents(content, personId, isMainPerson) {
  const mainPerson = content.detail.find(f => f.fromPersonId === personId);
  const fatherPerson = content.detail.find(f => f.fromPersonId === personId && f.relationshipType === 'Father');
  
  const motherPerson = content.detail.find(f => f.fromPersonId === personId && f.relationshipType === 'Mother');

  let mainPersonNode = { key: k, n: mainPerson.fromPerson, s: "PF", m: 0, f: 0, a: ["C", "F", "K"], pid: personId, group: 'Relationship'};
  if (isMainPerson) {
    mainPersonNode.rel = 'Self';
  } else {
    const relationshipToMainPerson = content.detail.find(f => f.xlevel === 1 && f.toPersonID === personId);
    if (relationshipToMainPerson) {
      mainPersonNode.rel = relationshipToMainPerson.relationshipType;
    }
    
  }

  let fatherNode;
  let motherNode;

  if (!!motherPerson) {
    k++;

    let isMotherInArray = initialData.find(id => id.n === motherPerson.toPerson);
    if (!!isMotherInArray) {
      mainPersonNode.m = isMotherInArray.key;
    } else {
      motherNode = { key: k, n: motherPerson.toPerson, s: 'F', pid: motherPerson.toPersonID, a:  ["C", "F", "K"], rel: 'Mother', group: 'Relationship' };
      mainPersonNode.m = k;
    }
    
  }

  if (!!fatherPerson) {
    k++;
    
    let isFatherInArray = initialData.find(id => id.n === fatherPerson.toPerson);
    if (!!isFatherInArray) {
      mainPersonNode.f = isFatherInArray.key;
    } else {
      fatherNode = { key: k, n: fatherPerson.toPerson, s: 'M', pid: fatherPerson.toPersonID, a:  ["C", "F", "K"], rel: 'Father', group: 'Relationship' };
      mainPersonNode.f = k;
    }
  }  

  if (!!motherNode && !!fatherNode) {
    motherNode.vir = fatherNode.key;
    fatherNode.ux = motherNode.key;
  }
  
  // { key: -1, n: "Helen Tasker", s: "F", m: 0, f: 0, vir: -2, a: ["A", "S"], pid: "9308062C", rel:"Mother", group: 'Relationship' },
  // { key: -2, n: "John Matrix", s: "M", m: -3, f: -4, ux: -1, a: ["E", "S"], pid: "9308044X", rel:"Father", group: 'Relationship' },
  // { key: 2, n: "Vincent Benedict", s: "M", m: -1, f: -2, a: ["B", "H", "K"], pid: "9308063E", rel:"Brother", group: 'Relationship' },

  if (fatherNode !== undefined) {
    initialData.push(fatherNode);
  }

  if (motherNode !== undefined) {
    initialData.push(motherNode);
  }
  
  const d = initialData.find(id => id.n === mainPersonNode.n);
  if (!!mainPersonNode && isMainPerson) {
    initialData.push(mainPersonNode);
  }

  if (d === null || d === undefined) {
    initialData.push(mainPersonNode);
  }
  
 }

 async function postData(url = '') {
  // Default options are marked with *
  const response = await fetch(url, {
    method: 'GET', // *GET, POST, PUT, DELETE, etc.
    mode: 'no-cors', // no-cors, *cors, same-origin
  });
  return response.json(); // parses JSON response into native JavaScript objects
}