import * as go from 'gojs';
//import {attrFill} from "./genogramhelper2"
//import {maleGeometry} from "./genogramhelper2"
//import {onclickOfNode} from "./genogramhelper2"

/*
The Male template needs the following attributes in a array:
a: ["B", "H"] - This hows green in the 4th pie.
Add "S" - if passed away.

*/

// This is for root

export function createEcoMapTemplate_R(myEcoMapDiagram, handlers, templateType) {
    const $$ = go.GraphObject.make;
    myEcoMapDiagram.nodeTemplateMap.add("Root",
        $$(go.Node, "Auto",
            {
                locationSpot: go.Spot.Center,
                selectionAdorned: false,
                //toolTip: handlers.commonToolTip,
                click: EntryPoint.showPersonAttributes,
                width: handlers.layerThickness * 2,
                height: handlers.layerThickness * 2
            },
            $$(go.Shape, "Circle",
                { fill: "white", strokeWidth: 0.5, spot1: go.Spot.TopLeft, spot2: go.Spot.BottomRight }),
            //$$(go.TextBlock,
            //    { font: "bold 14pt sans-serif", textAlign: "center" },
            //    new go.Binding("text")),
            $$(go.Panel, "Table",
                //{ defaultAlignment: go.Spot.Bottom, margin: 4 },
                $$(go.TextBlock,
                    { row: 0, column: 0, columnSpan: 3, alignment: go.Spot.Center },
                    { font: "bold 14pt sans-serif", textAlign: "center" },
                    new go.Binding("text")),
                $$(go.Picture, {
                    row: 3, column: 0, width: 20, height: 20,
                    margin: 2
                }, new go.Binding("source", "pathT")),
                $$(go.Picture, {
                    row: 3, column: 1, width: 20, height: 20,
                    margin: 2
                }, new go.Binding("source", "pathA")
                ),
                $$(go.TextBlock,
                    { row: 4, column: 0, columnSpan: 8, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
                    new go.Binding("text", "religion", v => " Rel: " + v ), new go.Binding("visible", "text", function (n) { return handlers.showAdvancedPersonFields(n) })),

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

        ));
}
