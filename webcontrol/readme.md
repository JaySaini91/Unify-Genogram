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