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

export function createEcoMapTemplate_LIST(myEcoMapDiagram, handlers, templateType) {
    const $$ = go.GraphObject.make;
    myEcoMapDiagram.nodeTemplateMap.add("LIST",
    $$(go.Node, "Auto",
    $$(go.Shape, "RoundedRectangle",
      new go.Binding("fill", "color")),
    $$(go.Panel, "Table",
      { defaultAlignment: go.Spot.Left },
      $$(go.TextBlock, { row: 0, column: 0, columnSpan: 2, font: "bold 12pt sans-serif" },
        new go.Binding("text", "key")),
      $$(go.TextBlock, { row: 1, column: 0 }, "Description:"),
      $$(go.TextBlock, { row: 1, column: 1 }, new go.Binding("text", "text")),
      $$(go.TextBlock, { row: 2, column: 0 }, "Color:"),
      $$(go.TextBlock, { row: 2, column: 1 }, new go.Binding("text", "pid"))
    )
  ));
}
