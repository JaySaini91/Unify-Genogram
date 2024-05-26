import * as CONSTANTS from "../utils/constants.js" ;
import {Renderer} from "../renderer.service";
import {EcoMapTransformer} from "./ecomaptransformer.service.js";
import {UnifyCRMODataProvider} from "../dataprovider/unifycrmodataprovider.service";
import {loadEcoMap} from "./ecomaphelper.js";
export class EcoMapRenderer extends Renderer{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    render(loadSettings, requestedPersonID){
        //return; // TODO remove
        this.loadSettings = loadSettings
        //return (`call to render genogram ${this.loadSettings.mode}`);
        let dataProvider = null;
        if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
        //dataProvider = new CRMODataProvider(loadSettings);    
        dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    Why is the data provider getting initialized again. This could be doubling up the calls.
        loadSettings.DataProvider = dataProvider // Is this replacing the loadsetting in the arguments?
        var backendDataSet = null ;
        //var backendDataSet = dataProvider.readData(loadSettings); // TO DO Implementation pending
        //this.loadSettings.graph = graphlib.json.read(JSON.parse(graphsample)) // Initialize the graph object
        
        let transformationProvider = new EcoMapTransformer(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet, requestedPersonID); // TO DO Implementation pending
        console.log("ecomapNodes are = " + this.loadSettings.ecomapNodes);
        console.log("ecomap link nodes are =" + this.loadSettings.ecomapLinkNodes);
        requestedPersonID = (requestedPersonID != null)? requestedPersonID :this.loadSettings.personID;
        loadEcoMap(this.loadSettings.ecomapNodes, this.loadSettings.ecomapLinkNodes, requestedPersonID, this.loadSettings.relationshipsWithOutEcomapLevel);

       //var personFullName = this.loadSettings.DataProvider.getGraphDataAsJSON().nodes.find(p => { return p.v == this.loadSettings.personID }).value.fullName ;
       //this.graphObj = loadD3Graph(transformedDataSet, this.loadSettings.personID, personFullName, this.loadSettings); // This methid can be bought inline into this class

    }

   
}