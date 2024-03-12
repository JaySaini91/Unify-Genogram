import * as go from 'gojs';
//import {attrFill} from "./genogramhelper2"
//import {maleGeometry} from "./genogramhelper2"
//import {onclickOfNode} from "./genogramhelper2"

/*
The Male template needs the following attributes in a array:
a: ["B", "H"] - This hows green in the 4th pie.
Add "S" - if passed away.

*/

export function createTemplate_F(myDiagram, handlers) {
  const $ = go.GraphObject.make;
  myDiagram.nodeTemplateMap.add("F",  // Female
    $(go.Node, "Vertical",
      {
        locationSpot: go.Spot.Center, locationObjectName: "ICON",
        selectionObjectName: "ICON"
      },
      new go.Binding("opacity", "hide", h => h ? 0 : 1),
      new go.Binding("pickable", "hide", h => !h),
      $(go.Panel,
        { name: "ICON" },
        $(go.Shape, "PlusLine",
        { position: new go.Point(40, 0), width: 12, height: 12, strokeWidth: 1, fill: "white", stroke: "black", portId: "" }, new go.Binding("visible", "e",function(expanded) { return !expanded; })),

        $(go.Shape, "Circle",
        { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
        $(go.Picture, {
          column: 0, width: 30, height: 30,
          margin: 0, imageStretch: go.GraphObject.UniformToFill
        }, new go.Binding("source", "pathU")),
        
        $(go.Panel,
          { // for each attribute show a Shape at a particular place in the overall square
            itemTemplate:
              $(go.Panel,
                $(go.Shape,
                  { stroke: null, strokeWidth: 0 },
                  new go.Binding("fill", "", handlers.attrFill),
                  new go.Binding("geometry", "", handlers.femaleGeometry))
              ),
            margin: 1
          },
          new go.Binding("itemArray", "a")
        )
      ),
      $(go.Panel, "Table",
        $(go.Picture, {
          column: 0,width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathT")),
        $(go.Picture, {
          column: 1,width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathA")
        )),

      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "n")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "rel")),
     // $(go.TextBlock,
     //   { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
     //   new go.Binding("text", "pid")),
        $(go.Panel, "Horizontal",
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "dob")),
         
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "ageverified", v => " ("+v+")"), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "green" : "red"), ),
        ),
     //   $(go.TextBlock,
     //     { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 10px Georgia, Serif" },
     //     new go.Binding("text", "sexText", v => "Gender: " + v)),
     // $(go.TextBlock,
     //   { textAlign: "center", editable: true, maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 6px Georgia, Serif" },
     //   new go.Binding("text", "address")),
     // $(go.TextBlock,
     //   { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 10px Georgia, Serif" },
     //   new go.Binding("text", "casemanager", v => "Case Manager: " + v)),
    { click: handlers.onclickOfNode },
      {mouseHover: handlers.onclickOfNode},
      {
        contextMenu:     // define a context menu for each node
          $("ContextMenu",  // that has one button
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 1 +"),
              { click: EntryPoint.expandNode1 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 2 +"),
              { click: EntryPoint.expandNode2 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 3 +"),
              { click: EntryPoint.expandNode3 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Show Profile"),
              { click: EntryPoint.showProfile }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Show Graph"),
              { click: EntryPoint.showPersonNetwork }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, new go.Binding("text", "redacted", h => (h) ? "Undo Redact" : "Redact")),
              { click:  EntryPoint.redactNode })
            // more ContextMenuButtons would go here
          )  // end Adornment
    }
    ));
}



export function createDebugTemplate_F(myDiagram, handlers) {
  const $ = go.GraphObject.make;
  myDiagram.nodeTemplateMap.add("F",  // Female
    $(go.Node, "Vertical",
      {
        locationSpot: go.Spot.Center, locationObjectName: "ICON",
        selectionObjectName: "ICON"
      },
      new go.Binding("opacity", "hide", h => h ? 0 : 1),
      new go.Binding("pickable", "hide", h => !h),
      $(go.Panel,
        { name: "ICON" },
        $(go.Shape, "Circle",
        { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#a1a1a1", portId: "" }),
        $(go.Picture, {
          column: 0, width: 30, height: 30,
          margin: 0, imageStretch: go.GraphObject.UniformToFill
        }, new go.Binding("source", "pathU")),
        $(go.Panel,
          { // for each attribute show a Shape at a particular place in the overall square
            itemTemplate:
              $(go.Panel,
                $(go.Shape,
                  { stroke: null, strokeWidth: 0 },
                  new go.Binding("fill", "", handlers.attrFill),
                  new go.Binding("geometry", "", handlers.femaleGeometry))
              ),
            margin: 1
          },
          new go.Binding("itemArray", "a")
        )
      ),
      $(go.Panel, "Table",
        $(go.Picture, "Horizontal", {
          row: 0, column: 1, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathRelationship")
        ),
        $(go.Picture, {
          row: 1, column: 0, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathT")),
        $(go.Picture, {
          row: 1, column: 1, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathA")
        ),
        $(go.Picture, {
          row: 2, column: 0, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathA", v => handlers.showMetalillness(v))),
        $(go.Picture, {
          row: 2, column: 1, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "physicalillness", v => handlers.showPhysicalillness(v))),
       
        $(go.Picture, {
          row: 2, column: 3, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "alcoholanddrugabuse", v => handlers.showAlcoholabuse(v))),
        
        $(go.Picture, {
          row: 2, column: 4, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "alcoholanddrugabuse", v => handlers.showDrugabuse(v)))
        ),
      $(go.Panel, "Vertical",
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "key", v => " key = "+v)),
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 10px Georgia, Serif" },
            new go.Binding("text", "s", v => " Template = "+v)),
         
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "m", v => " mother = "+v), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "green" : "green"), ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
            new go.Binding("text", "f", v => " father = "+v), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "red" : "red"), ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
              new go.Binding("text", "ux", v => " wife = "+v), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "brown" : "brown"), ),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
                new go.Binding("text", "vir", v => " husband = "+v), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "blue" : "blue"), ),
        ),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "n")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "rel")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "pid")),
        $(go.Panel, "Horizontal",
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "dob")),
         
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "ageverified", v => " ("+v+")"), new go.Binding("stroke", "ageverified", h => h=="Verified" ? "green" : "red"), ),
        ),
        $(go.TextBlock,
          { textAlign: "center",  editable: true, maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 6px Georgia, Serif" },
          new go.Binding("text", "address")),
    { click: handlers.onclickOfNode },
      {mouseHover: handlers.onclickOfNode},
      {
        contextMenu:     // define a context menu for each node
          $("ContextMenu",  // that has one button
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 1 +"),
              { click: EntryPoint.expandNode1 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 2 +"),
              { click: EntryPoint.expandNode2 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 3 +"),
              { click: EntryPoint.expandNode3 }),
              $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Show Profile"),
              { click: EntryPoint.showProfile })
            // more ContextMenuButtons would go here
          )  // end Adornment
    }
    ));
}