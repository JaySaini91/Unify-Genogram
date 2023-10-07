import * as CONSTANTS from "../utils/constants.js" ;
import {Renderer} from "../renderer.service";
import { renderGenoDiagramData } from "./genogramhelper2.js";
import {GenogramCRMTransformationProvider} from "./genogramcrmtransfromationprovider.service";
import {UnifyCRMODataProvider} from "../dataprovider/unifycrmodataprovider.service";
export class GenogramRenderer extends Renderer{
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
        
        var backendDataSet = dataProvider.readData(loadSettings); // Commented as this code has been  moved to parent.
        
        let transformationProvider = new GenogramCRMTransformationProvider(loadSettings);
        var transformedDataSet = transformationProvider.transform(backendDataSet); // TO DO Implementation pending
        renderGenoDiagramData(this.loadSettings.renderInput, 1);

    }
}