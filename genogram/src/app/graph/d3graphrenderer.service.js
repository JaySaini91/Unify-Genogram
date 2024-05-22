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
        //return ;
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
        
        let transformationProvider = new D3GraphTransformer(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
       // renderGenoDiagramData(this.loadSettings.renderInput, 1);
       var personFullName = this.loadSettings.DataProvider.getGraphDataAsJSON().nodes.find(p => { return p.v == this.loadSettings.personID }).value.fullName ;
        this.graphObj = loadD3Graph(transformedDataSet, this.loadSettings.personID, personFullName, this.loadSettings); // This methid can be bought inline into this class

    }

    showPerson(contactId){
        showGraphTab();
        this.graphObj.selectNode([
            {
               class: '9500025D'}]);

        //this.graphObj.selectNode('9500025D');

    }

    

   
}