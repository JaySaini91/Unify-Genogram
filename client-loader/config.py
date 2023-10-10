

repo_db = {
    "host": "localhost",
    "user": "root",
    "passwd": "my secret password",
    "dbname":""
    
}


repo_table_name = ""
api_key = 'asdad'

SETTINGS = {
        
        "DEV17": {
      
        "CLIENT_ID": "0cfe55ab-d328-4ce0-8e8f-c79c6ae6d584",
        "CLIENT_SECRET": "3rz1C.T-Sx6D51yFc0seO_6evS8.6waEp_",
        "RESOURCE": "https://unify-dev17.api.crm6.dynamics.com",
        "ODATA_API_HOST":"https://unify-dev17.api.crm6.dynamics.com"       
      
        }
    }
#use_anonymous = True

def main():
    print(SETTINGS['DM1']['ODATA_API_HOST'])
    #loadclientbypersonid('UAT','5555')

if __name__ == "__main__":
    main()