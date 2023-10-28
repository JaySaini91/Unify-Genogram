import * as CONSTANTS from "../utils/constants.js" ;
import {Renderer} from "../renderer.service";
import {D3GraphTransformer} from "./d3graphtransformer.service.js";
import {UnifyCRMODataProvider} from "../dataprovider/unifycrmodataprovider.service";
import {loadD3Graph} from "./d3graphhelper.js";
export class D3GraphRenderer extends Renderer{
    constructor(loadSettings){
        super(loadSettings);
        this.loadSettings = loadSettings;
    }
    //method to return the string
    render(loadSettings){
        this.loadSettings = loadSettings
        //return (`call to render genogram ${this.loadSettings.mode}`);
        let dataProvider = null;
        if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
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

    showPerson(contactId){
        

    }

   
}