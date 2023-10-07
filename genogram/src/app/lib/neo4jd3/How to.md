read graphlib output
tnodes = []
for each snode in nodes:
    create tnode // for target
    read snode."v" into tnode."id"
    read snode."v" into tnode."labels"
    Create tnode."properties" 
        read snode."fullName" into tnode."fullname"
    tnodes.pop(tnode)
trelationhips = []
i = 1
for each sedge in edges
    create t_relationship
    read i++ into  t_relationship."id"
    read sedge."value" into t_relationship."type"
    read sedge."v" into t_relationship."snode"
    read sedge."w" into t_relationship."tnode"
    trelationhips.pop(trelationhip)

transformedResponse = new Object();

transformedResponse.results = []
data = []
graph = new Object ;
graph.nodes = tnodes
graph.relationshops = trelationhips
data.pop(graph)
results_data = new object()
results_data.columns = ["user", "entity"];
results_data.data = data
transformedResponse.results.pop(results_data)

# Mandatories for D3
- Properties must be present.
- On relationship 
    Properties is optional.
    Type is optional







