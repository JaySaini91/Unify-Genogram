import json
import requests
import uuid
from adal import AuthenticationContext
import loginconfig
#import authenticator
import ssl
import sys
import PublishToken

print ('running python')


#getCRMToken(env)

# Needs to read parameters from command prompt. Read configuration, authenticate, and put the token in a file.

def getCRMToken(env):
    authority = 'https://login.microsoftonline.com/95b907c2-752b-4850-88ad-86939ce522f0/'
 
    resource = loginconfig.SETTINGS[env]['RESOURCE']
  
    clientId = loginconfig.SETTINGS[env]['CLIENT_ID']
  
    clientsecret =loginconfig.SETTINGS[env]['CLIENT_SECRET']
    auth_context = AuthenticationContext(authority)
    token = auth_context.acquire_token_with_client_credentials(resource, clientId,clientsecret)
    print(token['accessToken'])
    return token['accessToken']


def main():
    if(len(sys.argv) > 1):
        env = sys.argv[1]
    print('Environment is = '+env)
    print("Hello World!")
    token = getCRMToken(env)
    PublishToken.writeTokenToFile(token)

if __name__ == "__main__":
    main()