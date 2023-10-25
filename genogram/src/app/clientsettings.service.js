import * as CONSTANTS from "./utils/constants.js" ; 
export class ClientSettings{
    constructor(queryString){
        
        this.queryString = queryString;
        this.parseQueryString();
        
    }
    //method to return the string
     parseQueryString(){
        
        if(this.queryString == null) return ;
        var params = new URLSearchParams(this.queryString);

        this.source_entity_id =  params.get("id");
        this.source_entity_type =  params.get("typename");
        this._api_base_url = params.get("_api_base_url");
        this.data =  params.get("data");
        var data_params = this.data.split(";")
        for (var param in data_params){
            var keyVal = data_params[param].split(":");
            var val = keyVal.pop();
            var key = keyVal.pop();
            if(key == "cid"){
                this.contact_id = val;
            }
            if(key == "pid"){
                this.person_id = val;
            }
            if(key == "ltype"){
                this.load_type = val;
            }
            if(key == "context"){
                this.context = val;
            }

        }
    }

    get(settingName){
        return this[settingName];
    }

    set(settingName , value){
        this[settingName] = value;
    }

    hasPersonId(){
        if(this.person_id !=null ) return true; 
        else return false;
    }

    showActionBar(){
        switch(this.load_type){
            case CONSTANTS.LOAD_TYPE_STAND_ALONE: return true;
            case CONSTANTS.LOAD_TYPE_UNIFY_CASE_PROFILE: return false;
            case CONSTANTS.LOAD_TYPE_UNIFY_GENOGRAM_VERSION: return false;
            case CONSTANTS.LOAD_TYPE_UNIFY_NAVIGATION : return true;
            case CONSTANTS.LOAD_TYPE_UNIFY_PERSON_PROFILE: return true;
        }
    }

}