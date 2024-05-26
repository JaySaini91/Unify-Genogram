export function escapeJSON(jsonStr){

    return jsonStr.replace(/\\n/g, "\\n")
                                      .replace(/\\'/g, "\\'")
                                      .replace(/\\"/g, '\\"')
                                      .replace(/\\&/g, "\\&")
                                      .replace(/\\r/g, "\\r")
                                      .replace(/\\t/g, "\\t")
                                      .replace(/\\b/g, "\\b")
                                      .replace(/\\f/g, "\\f");
}
/*
Relationship Label format - Father:Father Aboriginal
*/

export function util_getMappedRelName(relationshipString, strictMatch = false){
    if(strictMatch){
        return util_getActualRelName(relationshipString);
    }
    if(relationshipString == null ) return "";
    var relCollection = relationshipString.split(":");
    return (relCollection.length ==2)? relCollection[0]:relCollection[0];
}

/*
Relationship Label format - Father:Father Aboriginal
*/


export function util_getActualRelName(relationshipString){
    if(relationshipString == null ) return "";
    var relCollection = relationshipString.split(":");
    return (relCollection.length ==2)? relCollection[1]:relCollection[0];
}

