import { myEcoMapDiagram } from "../ecomaps/ecomaphelper";
export class EcoMapRedactHandler {
    constructor(loadSettings) {

        this.loadSettings = loadSettings;
    }

    redactNodeOnCanvas(nodeObj) {

        console.debug("ecomap redact called");
        var model = myEcoMapDiagram.model;
        var data = model.findNodeDataForKey(nodeObj.part.data.key);
        if (data) {
            if(data.redacted){
                this.undoRedactNodeOnCanvas(nodeObj);
                return;
            }
            model.startTransaction("modified property");
            var redacted_name = this.generateRedactionString(data.text);
            var redacted_dob = this.generateRedactionString(data.dob);
            var graph = this.loadSettings.graph;
            if (graph.hasNode(data.pid)) {// Update graph on the redaction status
                var graphNode = graph.node(data.pid);
                graphNode.redacted = true;
            }
                        
            model.set(data, "redacted_text", data.text);
            model.set(data, "text", redacted_name);
            model.set(data, "redacted", true);
            

            // ... maybe modify other properties and/or other data objects
            model.commitTransaction("modified property");
        }
        else {
            console.debug("could not find node")
        }
    }

    undoRedactNodeOnCanvas(nodeObj) {

        console.debug("undo redact called");
        var model = myEcoMapDiagram.model;
        var data = model.findNodeDataForKey(nodeObj.part.data.key);
        if (data) {
            model.startTransaction("modified property");
            var undo_name = data.redacted_text;
            var graph = this.loadSettings.graph;
            if (graph.hasNode(data.pid)) {// Update graph on the redaction status
                var graphNode = graph.node(data.pid);
                graphNode.redacted = false;
                graphNode.fullName = undo_name;
                //graphNode.dob = undo_dob;
            }
            model.set(data, "text", undo_name);
            //model.set(data, "dob", undo_dob);
            model.set(data, "redacted", false);
            //model.set(data, "ageverified", "");

            // ... maybe modify other properties and/or other data objects
            model.commitTransaction("modified property");
        }
        else {
            console.debug("could not find node")
        }
    }

    generateRedactionString(currentValue) {
        if (currentValue) {
            return currentValue.replaceAll(/./g, "#");
        }
        else
            return "";


    }
}