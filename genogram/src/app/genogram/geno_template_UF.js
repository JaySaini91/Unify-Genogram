import * as go from 'gojs';
//import {attrFill} from "./genogramhelper2"
//import {maleGeometry} from "./genogramhelper2"
//import {onclickOfNode} from "./genogramhelper2"

export function createTemplate_UF(myDiagram, handlers) {
  const $ = go.GraphObject.make;
  myDiagram.nodeTemplateMap.add("UF",  // female
  $(go.Node, "Vertical",
    { locationSpot: go.Spot.Center, locationObjectName: "ICON", selectionObjectName: "ICON" },
    new go.Binding("opacity", "hide", h => h ? 0 : 1),
    new go.Binding("pickable", "hide", h => !h),
    $(go.Panel,
      { name: "ICON" },
      $(go.Shape, "Circle",
        { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
      $(go.Panel,
        { // for each attribute show a Shape at a particular place in the overall circle
          itemTemplate:
            $(go.Panel,
              $(go.Shape,
                { stroke: null, strokeWidth: 0 },
                new go.Binding("fill", "", attrFill),
                new go.Binding("geometry", "", femaleGeometry))
            ),
          margin: 1
        },
        new go.Binding("itemArray", "a")
      )
    ),
    $(go.TextBlock,
      { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(200,255,255,0.5)" },
      new go.Binding("text", "n")),
    $(go.TextBlock,
      { textAlign: "center", maxSize: new go.Size(120, NaN), background: "rgba(255,255,255,0.5)" },
      new go.Binding("text", "rel")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "pid")),        
    { click: onclickOfNode },
    {
        contextMenu:     // define a context menu for each node
          $("ContextMenu",  // that has one button
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Search and Link"),
              { click: reloadDiagram })
            // more ContextMenuButtons would go here
          )  // end Adornment
    }
  ));
}