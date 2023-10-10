import threading

import json
import requests
import uuid
import authenticator
import ssl


def loadclient(messageObj):
   print('loadclient')
   #loop through the list and call the API.
    
def getRecordsToProcess(date_str):
    print('calls the load repo to get the clients')
    return " list of person records"

def loadclientbypersonid (personid):
   ssl._create_default_https_context = ssl._create_unverified_context

   print('load client by person id')
   url = '''https://api-test.csyw.qld.gov.au/uat/publish.icms.cdc/icms.cdc/notification/PERSON?api-version=v1'''
   #Ocp-Apim-Subscription-Key: 21ab162f94dc438aa1a4bf7c0979b4fb
   # ;product=unify-stage1-uat
   epi_person_load_json='[ { "PERSON_REFERENCE":"$PID", "ENTITY_TYPE":"PERSON", "IDENTIFIER":"$PID", "ACTION_TYPE":"DM_INSERT", "CHANGED_AT":"02\/07\/2021 8:00:17 PM", "CHANGED_BY":"svcUnifyDM1@communities.qld.gov.au", "CHANGED_TYPE":"UNIFY.ICMS.PERSON.V1", "CHANGED_ID":"E643CE04-68D6-4BE3-9310-8B670853E1F2", "ATTRIBUTE_GROUP":"dbo.person", "CHANGE_METADATA":"" } ]'
   #epi_person_load_json = '[{"PERSON_REFERENCE":"909878P","ENTITY_TYPE":"COURT_IJIS","IDENTIFIER":"4","ACTION_TYPE":"CREATE","CHANGED_AT":"29/09/2020 8:41:46 PM","CHANGED_BY":"mjayanti@communities.qld.gov.au","CHANGED_TYPE":"UNIFY.ICMS.PERSON.V1","CHANGED_ID":"string","ATTRIBUTE_GROUP":"string","CHANGE_METADATA":"string"}]'
      # request ends

   epi_person_load_json = epi_person_load_json.replace('$PID',personid)
   epi_person_load_json = epi_person_load_json.replace('$PID',personid)
   #epi_person_load_json = epi_person_load_json.replace('$GUID',str(uuid.uuid4()))
   print(epi_person_load_json)
   headers = '''{"Authorization": "Bearer $token","Content-Type": "application/json", "Ocp-Apim-Subscription-Key":"322f91080af44d0c9468d4fc43fa44b3", "userName":"322f91080af44d0c9468d4fc43fa44b3", "correlationid":"E643CE04-68D6-4BE3-9310-8B670853E1F2"}'''
   #headers = '''{"Content-Type": "application/json", "Ocp-Apim-Subscription-Key":"21ab162f94dc438aa1a4bf7c0979b4fb"}'''
   headers = json.loads(headers.replace('$token',authenticator.getEIPToken()))
   #epi_person_load_json = json.load(epi_person_load_json)
   #print(headers)
   response = requests.post(url, data=epi_person_load_json, headers=headers, verify=False)
   #response = requests.post(url, data=epi_person_load_json,  verify=False)
   if(response.status_code == 200):
      print(personid+' ,eipsuccess')
   else:
      print(response)
      print(response.content)
      
def main():
    print("Hello World!")
    loadclientbypersonid('5555')

if __name__ == "__main__":
    main()