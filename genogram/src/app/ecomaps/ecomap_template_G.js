import * as go from 'gojs';
//import {attrFill} from "./genogramhelper2"
//import {maleGeometry} from "./genogramhelper2"
//import {onclickOfNode} from "./genogramhelper2"

/*
The Male template needs the following attributes in a array:
a: ["B", "H"] - This hows green in the 4th pie.
Add "S" - if passed away.

*/

export function createEcoMapTemplate_G(myEcoMapDiagram, handlers, templateType) {
    const $$ = go.GraphObject.make;
    myEcoMapDiagram.nodeTemplate =
        $$(go.Node, "Spot",
            {
                locationSpot: go.Spot.Center,
                selectionAdorned: false,
                click: EntryPoint.showPersonAttributes,
                doubleClick: EntryPoint.showEcoMap,
                mouseHover: EntryPoint.showPersonAttributes,
                toolTip: handlers.commonToolTip
            },
            $$(go.Shape, // this always occupies the full circle
                { fill: "lightgray", strokeWidth: 0 },
                new go.Binding("geometry", "", handlers.makeAnnularWedge),
                new go.Binding("fill", "color")),
            // $$(go.TextBlock,
            //       { width: handlers.layerThickness, textAlign: "center" },
            //       new go.Binding("alignment", "", handlers.computeTextAlignment),
            //       //new go.Binding("angle", "angle", handlers.ensureUpright),
            //       new go.Binding("text")),
            $$(go.Panel, "Table",
                new go.Binding("alignment", "", handlers.computeTextAlignment),
                $$(go.TextBlock,
                    { row: 0, column: 0, columnSpan: 3 },
                    { font: "bold 10pt sans-serif", textAlign: "center" },
                    // new go.Binding("alignment", "", handlers.computeTextAlignment),
                    new go.Binding("text")),
                $$(go.TextBlock,
                    { row: 2, column: 0, columnSpan: 4, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
                    new go.Binding("text", "rel")),
                $$(go.Picture, {
                    row: 3, column: 0, width: 20, height: 20,
                    margin: 2
                },
                    //new go.Binding("alignment", "", handlers.computeTextAlignment),
                    new go.Binding("source", "pathT")),
                $$(go.Picture, {
                    row: 3, column: 1, width: 20, height: 20,
                    margin: 2
                },
                    //new go.Binding("alignment", "", handlers.computeTextAlignment),
                    new go.Binding("source", "pathA")
                ),
                $$(go.TextBlock,
                    { row: 4, column: 0, columnSpan: 3, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
                    new go.Binding("text", "dob"), new go.Binding("visible", "text", function (n) { return handlers.showAdvancedPersonFields(n) })),
                $$(go.TextBlock,
                    { row: 4, column: 3, columnSpan: 1, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
                    new go.Binding("text", "ageverified",  v => " (" + handlers.ageVerificationCodeMap(v) + ")"), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "green" : "red"), new go.Binding("visible", "text", function (n) { return handlers.showAdvancedPersonFields(n) })),
                
                $$(go.TextBlock,
                    { row: 5, column: 0, columnSpan: 4, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
                    new go.Binding("text", "religion", v => " Religion: " + v ), new go.Binding("visible", "text", function (n) { return handlers.showAdvancedPersonFields(n) })),
                

            ),
            {
                contextMenu:     // define a context menu for each node
                  $$("ContextMenu",  // that has one button
                  $$("ContextMenuButton",
                  {
                    "ButtonBorder.fill": "white",
                    "_buttonFillOver": "skyblue"
                  },
                  $$(go.TextBlock, "Show EcoMap"),
                  { click: EntryPoint.showEcoMap }),
                
                  $$("ContextMenuButton",
                      {
                        "ButtonBorder.fill": "white",
                        "_buttonFillOver": "skyblue"
                      },
                      $$(go.TextBlock, "Show Profile"),
                      { click: EntryPoint.showProfile }),
                      $$("ContextMenuButton",
                      {
                        "ButtonBorder.fill": "rgb(92, 214, 192)",
                        "_buttonFillOver": "skyblue"
                      },
                      $$(go.TextBlock, "Show Graph"),
                      { click: EntryPoint.showPersonNetwork }),
        
                      $$("ContextMenuButton",
                      {
                        "ButtonBorder.fill": "white",
                        "_buttonFillOver": "skyblue"
                      },
                      $$(go.TextBlock, new go.Binding("text", "redacted", h => (h) ? "Undo Redact" : "Redact")),
                      { click: EntryPoint.redactEcomapNode },),
        
        
        
                    // more ContextMenuButtons would go here
                  )  // end Adornment
              }
            // $$(go.TextBlock,
            //     { width: layerThickness, textAlign: "center" },
            //     new go.Binding("alignment", "", computeTextAlignment2),
            //     new go.Binding("angle", "angle", ensureUpright),
            //     new go.Binding("text"))
        );
}

export function createEcoMapTemplate_G_bk(myEcoMapDiagram, handlers, templateType) {
    const $$ = go.GraphObject.make;
    myEcoMapDiagram.nodeTemplate =
        $$(go.Node, "Spot",
            {
                locationSpot: go.Spot.Center,
                selectionAdorned: false,
                click: handlers.nodeClicked,
                toolTip: handlers.commonToolTip
            },
            $$(go.Shape, // this always occupies the full circle
                { fill: "lightgray", strokeWidth: 0 },
                new go.Binding("geometry", "", handlers.makeAnnularWedge),
                new go.Binding("fill", "color")),
            $$(go.TextBlock,
                { width: handlers.layerThickness, textAlign: "center" },
                new go.Binding("alignment", "", handlers.computeTextAlignment),
                new go.Binding("angle", "angle", handlers.ensureUpright),
                new go.Binding("text")),
            // $$(go.TextBlock,
            //     { width: layerThickness, textAlign: "center" },
            //     new go.Binding("alignment", "", computeTextAlignment2),
            //     new go.Binding("angle", "angle", ensureUpright),
            //     new go.Binding("text"))
        );
}
