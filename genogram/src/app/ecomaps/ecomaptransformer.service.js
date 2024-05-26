import * as CONSTANTS from "../utils/constants.js" ;
import {TransformationProvider} from "../transformationprovider.service.js"
import { util_getMappedRelName, util_getActualRelName } from "../utils/util.js";
import * as graphlib  from "@dagrejs/graphlib";
import {GenogramCRMTransformationProvider} from "../genogram/genogramcrmtransfromationprovider.service.js"
export class EcoMapTransformer extends TransformationProvider{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    /*
    Node collection structure
    [
        {key:<personid>, text:<name>, <color of node>}
    ]

    Link collection structure
    [
        {from:<key of node>, to:<key of node>, color:<color>}
    ]
    */

    transform(dataset, requestedPersonID){

        //var graph_json = graphlib.json.write(this.loadSettings.graph);
        //var allnodes = graph_json.nodes; 
        var allnodes = this.loadSettings.graph.nodes();
        var defaultSelectedPerson = (requestedPersonID !=null)? requestedPersonID:this.loadSettings.personID ;      
        var ecomapNodes = []      
        var selectedNode = null
        // Create collection of nodes for the ecomap
        var level0Key = (requestedPersonID !=null)? requestedPersonID:this.loadSettings.personID ;
        var level1Key = "1";
        var level2Key = "2";
        var level3Key = "3";
        var level4Key = "4";
        var ListKey = "100";

        // const level1_color = go.Brush.randomColor(128, 240);
        // const level2_color = go.Brush.randomColor(128, 240);
        // const level3_color = go.Brush.randomColor(128, 240);
        // const level4_color = go.Brush.randomColor(128, 240);

        const level1_color = "#ABEBC6";
        const level2_color = "#AED6F1";
        const level3_color = "#FCF3CF";
        const level4_color = "#FAE5D3";


        ecomapNodes.push({key:level1Key, text:" ", color:level1_color});
        ecomapNodes.push({key:level2Key, text:" ", color:level2_color});
        ecomapNodes.push({key:level3Key, text:" ", color:level3_color});
        ecomapNodes.push({key:level4Key, text:" ", color:level4_color});
        ecomapNodes.push({key:ListKey, text:" ", color:level4_color});
        let transformationProvider = new GenogramCRMTransformationProvider(this.loadSettings);
        allnodes.forEach( element => {
            var snode = this.loadSettings.graph.node(element)
            if(snode == null) return;
            if(snode.fullName && !snode.fullName.includes("Unknown") /*&& !snode.passed*/){
                var nodeObj = {key:snode.personID, pid:snode.personID, text:snode.fullName, contactID:snode.contactID, color: '#FFFFFF', a: []};
              
                transformationProvider.setAllIndicatiors(nodeObj,snode);
                console.log("node object is =" + JSON.stringify(nodeObj));
                ecomapNodes.push(nodeObj);
            // var cloneForTest = JSON.parse(JSON.stringify(nodeObj))
            // cloneForTest.category= "LIST";
            // cloneForTest.key= cloneForTest.key+"-LIST";
            // //ecomapNodes.push(cloneForTest);
            // console.log("node object is =" + JSON.stringify(cloneForTest));
            
            }
            if(snode.personID == defaultSelectedPerson){
                selectedNode = snode; // find the node that goes in center
            }

            
        })

        var outEdges = this.loadSettings.graph.outEdges(defaultSelectedPerson);
        var linkNodes = []
        /**
         * Level 1 = 717710000
         * Level 2 = 717710001
         * Level 3 = 717710002
         * Level 4 = 717710003
        */ 

        linkNodes.push({from:level0Key, to:level1Key , color: level1_color})
        //linkNodes.push({from:level1Key, to:level2Key, color: level2_color})
        //linkNodes.push({from:level2Key, to:level3Key, color: level3_color})
        //linkNodes.push({from:level3Key, to:level4Key, color: level4_color})
        //linkNodes.push({from:level0Key, to:rel.w , color: '#FFD700'})
        var level1Nodes = [];
        var level2Nodes = [];
        var level3Nodes = [];
        var level4Nodes = [];
        level1Nodes.push(level1Key);
        level2Nodes.push(level2Key);
        level3Nodes.push(level3Key);
        level4Nodes.push(level4Key);
        var relationshipsWithOutEcomapLevel = []
       
        outEdges.forEach(rel => {

            var ecomaplevel = 0;
            var relationshipName = this.loadSettings.graph.edge(rel);
            var ecomaplevelObj  = this.loadSettings.graphEdgeCollection[rel.v+":"+rel.w+":"+util_getActualRelName(relationshipName)];
            var ecomapNode = ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w);
            //ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w).rel = relationshipName;
            if(!ecomapNode) return ;
            ecomapNode.rel = util_getActualRelName(relationshipName);
            
            if(ecomaplevelObj){

            ecomaplevel = ecomaplevelObj.ecomaplevel;
            ecomapNode.description = ecomaplevelObj.description;
            
            }
            

            switch (ecomaplevel){
                case CONSTANTS.ECOMAP_LEVEL.LEVEL_1: 
                                                    linkNodes.push({from:level0Key, to:rel.w , color: level1_color}); 
                                                    ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w).color = level1_color;
                                                    level1Nodes.push(rel.w)
                                                    break;
                case CONSTANTS.ECOMAP_LEVEL.LEVEL_2: //linkNodes.push({from:level1Key, to:rel.w , color: level2_color}); 
                                                    ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w).color = level2_color;
                                                    level2Nodes.push(rel.w)
                                                    break;
                case CONSTANTS.ECOMAP_LEVEL.LEVEL_3: //linkNodes.push({from:level2Key, to:rel.w , color: level3_color}); 
                                                    ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w).color = level3_color;
                                                    level3Nodes.push(rel.w)
                                                    break;
                case CONSTANTS.ECOMAP_LEVEL.LEVEL_4: //linkNodes.push({from:level3Key, to:rel.w , color: level4_color}); 
                                                    ecomapNodes.find((ecomapNode) => ecomapNode.key == rel.w).color = level4_color;
                                                    level4Nodes.push(rel.w)
                                                    break;
                default: relationshipsWithOutEcomapLevel.push(ecomapNode); 
            }
            //linkNodes.push({from:ListKey, to:rel.w+"-LIST" , color: '#000000'});            
        })

        level1Nodes.forEach(source => {
            level2Nodes.forEach(target => {
                linkNodes.push({from:source, to:target , color: level4_color}) 
            })
        })

        level2Nodes.forEach(source => {
            level3Nodes.forEach(target => {
                linkNodes.push({from:source, to:target , color: level3_color}) 
            })
        })

        level3Nodes.forEach(source => {
            level4Nodes.forEach(target => {
                linkNodes.push({from:source, to:target , color: level4_color}) 
            })
        })

        this.loadSettings.ecomapNodes = ecomapNodes;
        this.loadSettings.ecomapLinkNodes = linkNodes;
        this.loadSettings.relationshipsWithOutEcomapLevel = relationshipsWithOutEcomapLevel;
        //var nodesToRemove = []
        // ecomapNodes.forEach(n =>{
        //     if(n.color === '#FFFFFF' && n.key !== level0Key ) nodesToRemove.push(n.key);

        // })
        // console.log("Nodes to remove are");
        // console.log(nodesToRemove)
        // nodesToRemove.forEach(n =>{
        //     ecomapNodes.pop(t=>{t.key == n});

        // })
        console.log(ecomapNodes)

    }

   
}