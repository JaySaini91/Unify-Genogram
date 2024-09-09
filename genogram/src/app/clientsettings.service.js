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
        this.mode = 1 ;
        console.log("data = "+ this.data);
        var data_params = this.data.split(";")
        for (var param in data_params){
            var keyVal = data_params[param].split(":");
            var val = keyVal.pop();
            var key = keyVal.pop();
            if(key == "cid"){
                this.contact_id = val;
            }
            if(key == "pid" || key == "{personId"){
                this.person_id = val;
            }
            if(key == "{\"personId" && val != null){
                console.log("person id = "+ val);
                this.person_id = val.substring(1, val.length - 2);
            }
            if(key == "ltype"){
                this.load_type = val;
            }
            if(key == "context"){
                this.context = val;
            }
            if(key == "mode"){
                this.mode = val;
            }

        }
        if(this.data.startsWith("{")){
            this.data = JSON.parse(this.data);
            if(this.data.personId != null){
                this.person_id = this.data.personId;
            }
            console.log("person id = "+ this.person_id);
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

    isPreviewMode(){
        if(this.mode == 2 ) return true; 
        else return false;
    }

    
    isMultiPreviewMode(){
        if(this.mode == 3 ) return true; 
        else return false;
    }

    isStandAlone(){
        if(this.load_type == CONSTANTS.LOAD_TYPE_STAND_ALONE){
            return true
        } else return false;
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