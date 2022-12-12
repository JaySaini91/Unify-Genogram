# Genogram tool
## Learning materia 
https://gojs.net/latest/learn/index.html

## Steps to implement:
- Define the diagram object.
- Define the node template. The node template also includes the data binding definitions.
{ key: 0, n: "Aaron", s: "M", m: -10, f: -11, ux: 1, a: ["C", "F", "K"] }
The node data representing the people, processed by the setupDiagram function is below. The properties are:

key - OTB     - the unique ID of the person
n   - CUSTOME - the person's name
s   - CUSTOME - the person's sex
m   - CUSTOME - the person's mother's key
f   - CUSTOME - the person's father's key
ux  - CUSTOME - the person's wife
vir - CUSTOME - the person's husband
a   - CUSTOME - an Array of the attributes or markers that the person has

Limitations - 

- Father and son relationship will not show if mother is not there.
- If a grandfather relationship is mentioned how will it be shown. Currently it will not show if relationship between parents and grand father is not shown.
- How to show uncle relationships in the diagram.

Implementation plan - 
- Read all relations of a person. - 30 mins
- Add a variable called depth. - 5 mins
- Create static strings for person field names. - 5 mins
- Write logic to recursively loop through person depth. - 30 mins
- Add all person records to a collection. - 10 mins
- Add the graph lib. https://github.com/dagrejs/graphlib/wiki/API-Reference#alg-floyd-warshall - 10 mins
- Create a graph to traverse the relationship. - 30 mins
- Create a template genogram template for all possible relationships. - 60 mins
- Write the transformation logic for the genogram tree. - 30 mins
- Populate the genogram template for all relationships. - 30 mins
- Create template for unknown person. - 20 mins
- Write logic to save Genogram image to on person record - 30 mins. - Jason

External Librabries -
- https://gitbrent.github.io/bootstrap4-toggle/
- Bootstrap
- GoJS
- GraphLib