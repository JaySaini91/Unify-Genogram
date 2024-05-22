import * as CONSTANTS from "../utils/constants.js" ;
import {TransformationProvider} from "../transformationprovider.service.js"
import { util_getMappedRelName, util_getActualRelName } from "../utils/util.js";
import * as graphlib  from "@dagrejs/graphlib";
export class D3GraphTransformer extends TransformationProvider{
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
            trelationship.type = util_getActualRelName(sedge.value);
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