var SETTING_MODE_CRM = 'crm'
var SETTING_MODE_GRAPH = 'graph'
var REL_FATHER = "Father"
var REL_MOTHER = "Mother"
var REL_SON = "Son"
var REL_DAUGHTER =  "Daughter"
var REL_BROTHER = "Brother"
var REL_SISTER = "Sister"
var REL_COUSIN = "Cousin"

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
        //dataProvider = new CRMODataProvider(loadSettings);    
        dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
        loadSettings.DataProvider = dataProvider
        
        var backendDataSet = dataProvider.readData(loadSettings); // TO DO Implementation pending
        
        let transformationProvider = new GenogramCRMTransformationProvider(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
        renderGenoDiagramData(this.loadSettings.renderInput, 1);

    }
}

// Sample data genogram render
class SampleDataGenogramRenderer extends Renderer{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    render(loadSettings){
        console.debug("SampleDataGenogramRenderer render called");
        this.loadSettings = loadSettings
        //return (`call to render genogram ${this.loadSettings.mode}`);
        let dataProvider = null;
        if (loadSettings.mode == SETTING_MODE_CRM)
        dataProvider = new CRMODataProvider(loadSettings);        
        loadSettings.DataProvider = dataProvider
        var backendDataSet = null;
        //var backendDataSet = dataProvider.readData(loadSettings); // TO DO Implementation pending
        /**Initialize graph */
        this.loadSettings.graph = graphlib.json.read(JSON.parse(graphsample)) // Initialize the graph object
            

        //**End graph initialization */
        
        let transformationProvider = new GenogramCRMTransformationProvider(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
        renderGenoDiagramData(this.loadSettings.renderInput, 1);

    }
}

// Implementation
class D3GraphRenderer extends Renderer{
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
        //dataProvider = new CRMODataProvider(loadSettings);    
        dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
        loadSettings.DataProvider = dataProvider
        var backendDataSet = null ;
        //var backendDataSet = dataProvider.readData(loadSettings); // TO DO Implementation pending
        //this.loadSettings.graph = graphlib.json.read(JSON.parse(graphsample)) // Initialize the graph object
        
        let transformationProvider = new D3GraphTransformer(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
       // renderGenoDiagramData(this.loadSettings.renderInput, 1);
        loadD3Graph(transformedDataSet); // This methid can be bought inline into this class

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

class D3GraphTransformer extends TransformationProvider{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    transform(dataset){

        var graph_json = graphlib.json.write(this.loadSettings.graph);
        var tnodes = []
        var allnodes = graph_json.nodes;       
        allnodes.forEach( snode => {
            var tnode = new Object();
            tnode.id = snode.v;
            tnode.labels = [snode.v];
            tnode.properties = new Object();
            tnode.properties.fullName = snode.value.fullName;
            tnode.properties.contactID = snode.value.contactID;
            tnodes.push(tnode);
        })

        var alledges = graph_json.edges;
        var trelationships = []
        var i = 1
        alledges.forEach( sedge => {
            var trelationship = new Object();
            trelationship.id = i+++"" ;
            trelationship.type = sedge.value;
            if(!trelationship.type)
            trelationship.type = "Unknown"
            trelationship.startNode = sedge.v;
            trelationship.endNode = sedge.w;
            trelationship.properties = {};
            trelationships.push(trelationship);       

        })

        var transformedResponse = new Object();

        transformedResponse.results = []
        var data = []
        var graphParent = new Object();
        var graph = new Object() ;
        graph.nodes = tnodes;
        graph.relationships = trelationships;
        graphParent.graph = graph
        data.push(graphParent);
        var results_data = new Object();
        results_data.columns = ["user", "entity"];
        results_data.data = data;
        transformedResponse.results.push(results_data);
        transformedResponse.errors = [] ;
        console.debug(JSON.stringify(transformedResponse));
        this.removeReverseRelatiionships(transformedResponse);
        return transformedResponse ;
    }

    removeReverseRelatiionships(gData){

                
                
        gData.results[0].data[0].graph.relationships.forEach(pelement => {
            for (var i=0; i<gData.results[0].data[0].graph.relationships.length; i++ )
            {
                if(pelement.remove) return ;
                var currentElement = gData.results[0].data[0].graph.relationships[i];
                if (pelement.startNode == currentElement.endNode && pelement.endNode == currentElement.startNode ){
                    currentElement.remove = true;
                }
            }
        });

        gData.results[0].data[0].graph.relationships.filter(element => element.remove === true).forEach(pelement => { 
            console.debug(gData.results[0].data[0].graph.relationships.indexOf(pelement))
            gData.results[0].data[0].graph.relationships.splice(gData.results[0].data[0].graph.relationships.indexOf(pelement), 1)
            //delete pelement
        })
        console.log(gData);
        

    }
}

class GenogramCRMTransformationProvider extends TransformationProvider{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    transform(dataset){

        var transformedData = [
      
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
          transformedData= []

          this.loadSettings.renderInput =  transformedData;

        var g = this.loadSettings.graph;
        var allNodes = g.nodes();
        let k=1;
        let otherIndex = 2
       // this.loadSettings.renderInput.push({ key: k, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self" })
       // Handle Single Parents first as it updates the nodes
       allNodes.forEach(element => {
        this.findSingleFathers(element);
        this.findSingleMothers(element);
       })
       allNodes = g.nodes();
        allNodes.forEach(element => {
            console.log(element);
            console.log(g.node(element))
           
            var elementData = g.node(element)
            var gNode = {n:elementData.fullName,pid: elementData.personID, a: ["C", "F", "K"]};
            //this.isParentNotRecordedAtSource(element); // Debugging this statement
            //this.hasRelationship(element,REL_FATHER);
         
            this.findFamily(element);
            if(!this.hasBiologicalRelationship(element)) {
             console.debug(element + "has no biological relationship");
                return; // Exist if this person has no biological relationships in the system. This will placed in a separate group.
            }
            if(element == this.loadSettings.personID){
                //gNode = { key: 1, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self" }
                gNode.rel = "self" ;
                gNode.key = 1 ;
                gNode.s = "PF"
                gNode.m=0;
                gNode.f=0;
            }
            else{
                gNode.key = otherIndex;
                otherIndex ++ ;
                gNode.rel = elementData.relationshipName;
                //gNode.s = "M";
                gNode.s = this.getSex(elementData.sexText);
                gNode.m=0;
                gNode.f=0;
            }
            //let genogramNode = { key: k, n: elementData.fullName, s: "PF", m: 0, f: 0, a: ["C", "F", "K"], pid: elementData.personID, group: 'Relationship'};
            this.loadSettings.renderInput.push(gNode)
        });
        console.debug("After initial array creation");
        console.debug(this.loadSettings.renderInput); // TODO: Disable this
        // Find parents
        console.debug(JSON.stringify(graphlib.json.write(this.loadSettings.graph)))
        allNodes.forEach(element => {
            var elementData = g.node(element)
            var currentNode = this.loadSettings.renderInput.find(id => id.pid == element);
            if(currentNode == null) return;
            var currentNodeKey = currentNode.key;
            var outEdges = g.outEdges(element);
            var FatherKey = 0 ;
            var MotherKey = 0;
            outEdges.forEach(rel =>{
                var relationshipLabel = g.edge(rel);
                if(relationshipLabel == "Father" ||  relationshipLabel == "Mother")
                {
                    var relativePersonID = rel.w; 
                    var relativeNode =   this.loadSettings.renderInput.find(id => id.pid == relativePersonID);
                    if(relativeNode == null) {
                        console.debug("Unexpected: Biological relationship should have return relationhip - "+ relativePersonID)
                        return;
                    }
                    var relativeNodeKey = relativeNode.key; 
                    if(relationshipLabel == "Father")  {
                        currentNode.f = relativeNodeKey;
                        FatherKey = relativeNodeKey;
                        //currentNode.s = "M" // Why is current node set as Male. This is wrong. 
                        currentNode.a = ["E"];
                        if(MotherKey !=0 ){
                            relativeNode.ux = MotherKey ; // Set mother has wife of father. Only represents biological parents not their separation status
                        }
                    }  
                    if(relationshipLabel == "Mother")  {
                        currentNode.m = relativeNodeKey;
                        MotherKey = relativeNodeKey;
                        currentNode.s = "F"   
                        currentNode.a = ["A", "S"];
                        if(FatherKey !=0 ){
                            relativeNode.ux = FatherKey ; 
                        }
                    }
                   // this.loadSettings.renderInput.push(currentNode);
                }

             
            })

            // Set parents
            var motherNode, fatherNode;
            if(MotherKey !=0 ){
                motherNode = this.loadSettings.renderInput.find(id => id.key == MotherKey);
            }

            if(FatherKey !=0 ){
                fatherNode = this.loadSettings.renderInput.find(id => id.key == FatherKey);
            }

            if(motherNode && fatherNode){
                motherNode.vir = fatherNode.key;
                fatherNode.ux = motherNode.key;
            }

           
        });
        console.debug(this.loadSettings.renderInput);
        console.debug(JSON.stringify(this.loadSettings.renderInput));
        return null;
    }

    findSingleFathers(pNode){
        var father = this.hasRelationship(pNode, REL_FATHER);
        var mother = this.hasRelationship(pNode, REL_MOTHER);
        var gender = "Male";
        if((father.length > 0 && mother.length <= 0)){
            var parentName = "Unknown"+"Parent"+pNode;
            var parentPersonID = Math.random()+"";
          //  personObj.fullName = jsonResponse.value[0].fullname
          //  personObj.contactID = jsonResponse.value[0].contactid
          //  personObj.personID = jsonResponse.value[0].hs_personid; 
         // "sexType": 717710002,
          //"sexText": "Male",
            var newParent = {'fullName':parentName,'contactID':"na",'personID':parentPersonID, 'sexType':717710001, 'sexText':"Female"} ;
            this.loadSettings.DataProvider.addGraphNode(newParent);
            this.loadSettings.DataProvider.addGraphEdge({'personID':pNode},newParent,REL_MOTHER );
            this.loadSettings.DataProvider.addGraphEdge(newParent,{'personID':pNode},REL_SON );
        }

    }

    findSingleMothers(pNode){
        var father = this.hasRelationship(pNode, REL_FATHER);
        var mother = this.hasRelationship(pNode, REL_MOTHER);
        var gender = "Male";
        if((father.length <= 0 && mother.length > 0)){
            var parentName = "Unknown"+"Parent"+pNode;
            var parentPersonID = Math.random()+"";
          //  personObj.fullName = jsonResponse.value[0].fullname
          //  personObj.contactID = jsonResponse.value[0].contactid
          //  personObj.personID = jsonResponse.value[0].hs_personid; 
         // "sexType": 717710002,
          //"sexText": "Male",
            var newParent = {'fullName':parentName,'contactID':"na",'personID':parentPersonID, 'sexType':717710001, 'sexText':"Male"} ;
            this.loadSettings.DataProvider.addGraphNode(newParent);
            this.loadSettings.DataProvider.addGraphEdge({'personID':pNode},newParent,REL_FATHER );
            this.loadSettings.DataProvider.addGraphEdge(newParent,{'personID':pNode},REL_SON );
        }

    }

    /** Check if a person has need parental relationship to be derived */
    findFamily(pNode){

        var father = this.hasRelationship(pNode, REL_FATHER);
        var mother = this.hasRelationship(pNode, REL_MOTHER);
        var brother = this.hasRelationship(pNode, REL_BROTHER);
        var sister = this.hasRelationship(pNode, REL_SISTER);
        var gender = "Male";
        var siblingLink = null ;
        if((father.length <= 0 && mother.length <= 0) && (brother.length >0 || sister.length > 0))
        {
            /** Has no parents on record */
            var siblingLink = null ;
            var siblingFather = null;
            var siblingMother = null ;
            if(brother.length >0 ){
                siblingLink = brother[0];
            } else if(sister.length >0 ){
                siblingLink = sister[0];
            }

            //siblingFather = this.hasRelationship(pNode, REL_FATHER); // Should this be looking for siblink Link
            siblingFather = this.hasRelationship(siblingLink.w, REL_FATHER); // Should this be looking for siblink Link
            siblingMother = this.hasRelationship(siblingLink.w, REL_MOTHER);
            if(siblingMother.length > 0 && siblingFather.length > 0 ){
                console.debug("pNode =" + pNode +"Father ="+siblingFather.w);
                this.loadSettings.DataProvider.addGraphEdge({'personID':pNode},{'personID':siblingFather[0].w}, REL_FATHER )
                this.loadSettings.DataProvider.addGraphEdge({'personID':siblingFather[0].w},{'personID':pNode},  REL_SON)
                
                //this.loadSettings.DataProvider.addGraphEdge(pNode,siblingFather, REL_SON )
                //this.loadSettings.DataProvider.addGraphEdge(siblingFather,pNode, REL_FATHER )
                console.debug("pNode =" + pNode +"Father ="+siblingMother.w);
                this.loadSettings.DataProvider.addGraphEdge({'personID':pNode},{'personID':siblingMother[0].w}, REL_MOTHER )
                this.loadSettings.DataProvider.addGraphEdge({'personID':siblingMother[0].w},{'personID':pNode},  REL_SON )

                //this.loadSettings.DataProvider.addGraphEdge(pNode,siblingMother, REL_SON )
                //this.loadSettings.DataProvider.addGraphEdge(siblingMother,pNode, REL_MOTHER )
            }

        }

    }

    hasBiologicalRelationship(pNode){

        return (this.hasRelationship(pNode,REL_FATHER).length> 0 || 
        this.hasRelationship(pNode,REL_MOTHER).length> 0 ||
        this.hasRelationship(pNode,REL_BROTHER).length> 0 ||
        this.hasRelationship(pNode,REL_SISTER).length> 0 || 
        this.hasRelationship(pNode,REL_SON).length> 0 ||
        this.hasRelationship(pNode,REL_DAUGHTER).length> 0);

    }

   

        /**Does this person has no listed parent? */
    hasRelationship(pNode,relationshipName) {
        var g = this.loadSettings.graph;
        // var myEdges = g.outEdges(pNode);
        // if(myEdges == null) return true;
        console.debug ("Has " + g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName).length +" " + relationshipName);
        return g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName) ;
       // var relNodes = g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName);
      //  if(relNodes.length > 0)
        //    console.debug ("Has" + relationshipName);
    
       // return false;

    }

    /*Determine gender code for genogram*/

    getSex(sexText){
        if(sexText){
            if(sexText == "Male") return "M";
            if(sexText == "Female") return "F";    
        }
        else return "UF";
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

/* This is deprecated and can only work with stage 1 implementation*/
class CRMODataProvider extends DataProvider{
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
            case "91f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Unknown 1"; break;
            case "89f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Parental Grand Mother"; break;
            case "87f3d8a6-0e97-ea11-a811-000d3ad1941e": return "Parental Grand Father"; break;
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

      return "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6Ii1LSTNROW5OUjdiUm9meG1lWm9YcWJIWkdldyIsImtpZCI6Ii1LSTNROW5OUjdiUm9meG1lWm9YcWJIWkdldyJ9.eyJhdWQiOiJodHRwczovL3VuaWZ5LXNpdDExLmFwaS5jcm02LmR5bmFtaWNzLmNvbSIsImlzcyI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0Lzk1YjkwN2MyLTc1MmItNDg1MC04OGFkLTg2OTM5Y2U1MjJmMC8iLCJpYXQiOjE2OTYwNTM0NzUsIm5iZiI6MTY5NjA1MzQ3NSwiZXhwIjoxNjk2MDU3Mzc1LCJhaW8iOiJFMkZnWUhDUXlONjFzdjA0NjdsTzgwV3JKTkorQWdBPSIsImFwcGlkIjoiMDVlZTUzY2ItNWY5Ni00ODBmLTliODgtZWY0Mzk3YWM4NTcxIiwiYXBwaWRhY3IiOiIxIiwiaWRwIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvOTViOTA3YzItNzUyYi00ODUwLTg4YWQtODY5MzljZTUyMmYwLyIsIm9pZCI6Ijc2N2UwMjEwLTUzMjYtNDk2Yy1hMGU4LWEyYjFhNjY1NTQxMCIsInJoIjoiMC5BV2NBd2dlNWxTdDFVRWlJcllhVG5PVWk4QWNBQUFBQUFBQUF3QUFBQUFBQUFBQm5BQUEuIiwic3ViIjoiNzY3ZTAyMTAtNTMyNi00OTZjLWEwZTgtYTJiMWE2NjU1NDEwIiwidGlkIjoiOTViOTA3YzItNzUyYi00ODUwLTg4YWQtODY5MzljZTUyMmYwIiwidXRpIjoiNjlDdXJTZE1SVVM5bmEwRGlnd3NBQSIsInZlciI6IjEuMCIsInhtc19jYWUiOiIxIn0.Isx_FpfPtOTdQc8gUtZSfabeHT-bWH7vEaJ0LPb0JQqTof4zLLoAxTqtKE2V0ezU2cuRaaz97CmRT_ww1jzMSjtfZuvn_O5SgDobblzxpc4Lq2cZsqfhjxMmH8r4SMy19cD5T5tUszpvlENp4PQZFeJLro0AsYPsHL6IU7_YbNHwNGZLmBhfvApGR8CxtMg5vo4O3EXyVzD5ZXxLkWJGZjx4U6BiDuKbXPRYRADgCMAY0mZtXzhpzjLdr-zlbjyE8MLdx623_BQFemUPk7HL2vC45pOeD_h9Ri4BnMA3A35pCXKI42nu-DyGnYhoYp-AhJracOH9Ez1njJGOfRG4-Q"
        
    }
}

class UnifyCRMODataProvider extends DataProvider{
    constructor(loadSettings){
        super(loadSettings)
        this.loadSettings = loadSettings;
    }
    //method to return the string
    readData(personID){

        var personEndpoint = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%27"+this.loadSettings.personID+"%27)";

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
        /*Add Sex* */
        personObj.sexType = jsonResponse.value[0].hs_sexassignedatbirth ;
        personObj.sexText = jsonResponse.value[0]["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"] ;
        /*Add Death */
        personObj.passed = jsonResponse.value[0].hs_personpassed ; // true false
        if(personObj.personID) personObj.personID = personObj.personID.trim();
        return personObj;
       // alert(jsonResponse.value)
    }

    getPersonRelationships(personObj, currentLevel){
        var contactID = personObj.contactID;
        if (currentLevel >= this.loadSettings.level) // Recursion exit
        {
            console.debug("Recursion level exit: Target="+this.loadSettings.level+" Current= "+currentLevel );
            return;
        } 
        if (this.loadSettings._person_rel_read_check[contactID]){
            console.debug("Contact details for = "+ contactID +"have already been retrived, hence exiting");
            return ;
        }

        //var relationshipUrlString = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/hs_involvedpersons?$filter=(hs_Person/contactid%20eq%20"+contactID+")";
        var relationshipUrlString = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/connections?$filter=((record1id_contact/contactid%20eq%20"+contactID+") and (record2objecttypecode eq 2) and (statecode eq 0))&$expand=record2id_contact($select=hs_personid,hs_age, fullname, hs_birthdate, hs_persontype, hs_culturalbackground, hs_ethnicitytext, hs_sexassignedatbirth,hs_personpassed)";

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
      
        toPersonObj.fullName = rel.record2id_contact.fullname;
        toPersonObj.relationship_id = rel["_record2roleid_value"];
        toPersonObj.relationshipName = rel["_record2roleid_value@OData.Community.Display.V1.FormattedValue"]
        //toPersonObj.relationshipName = this.loadSettings.relationshipLookup.getRelationshipName(rel._hs_involvementrole_value);
        toPersonObj.contactID = rel.record2id_contact.contactid;
        //toPersonObj.personID = jsonResponse.value[0].hs_personid; // This is error 
        toPersonObj.personID = rel.record2id_contact.hs_personid;
        toPersonObj.sexType = rel.record2id_contact.hs_sexassignedatbirth ;
        toPersonObj.sexText = rel.record2id_contact["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"] ;
        toPersonObj.passed = rel.record2id_contact.hs_personpassed ;
        toPersonObj.sexText = rel.record2id_contact["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"] ;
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

   



    getPersonDetailsFromInvolvedPeopleResponce(){
        
    }
}