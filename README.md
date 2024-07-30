#Folder structure
src
    app

        Folder-utils
    index.js - Initial script logic.

#NPM Instructions
set PATH= %PATH%;C:\minstall\node-v18.18.0-win-x64
npm install --save-dev webpack webpack-cli
npm i gojs    
npm install @dagrejs/graphlib
npm install --save-dev style-loader css-loader
npm install bootstrap
npm install --save-dev sass-loader node-sass
Example - https://github.com/Colt/webpack-demo-app/blob/master/src/index.js

Some useful test links

'?
id=37fb2ad6-1a70-ee11-8179-00224893374f&
typename=hs_genogramversion&
type=13158&
orgname=unq4c8eafed5a2e4615a6fddb6c65ba4&
OrgLCID=1033&UserLCID=1033'

// For Melliio Kontos from Cross functional dev environment, with both personID and ContactID in place
data=cid:464a015f-1068-ee11-9ae7-00224893374f;pid:9500025D;ltype:2;&id=464a015f-1068-ee11-9ae7-00224893374f;mode=1;&typename=contact&_api_base_url=https://unify-dev17.api.crm6.dynamics.com/api/data/v9.1

// Cross functional Eddard Start
http://127.0.0.1:5500/genogram/app_genogram.html?data=cid:464a015f-1068-ee11-9ae7-00224893374f;pid:9500016C;ltype:2;&id=464a015f-1068-ee11-9ae7-00224893374f;mode=1;&typename=contact&_api_base_url=https://unify-dev17.api.crm6.dynamics.com/api/data/v9.1

// For Melliio Kontos from Cross functional dev environment, with both personID and ContactID in place
data=cid:464a015f-1068-ee11-9ae7-00224893374f;pid:9500005P;ltype:2;&id=464a015f-1068-ee11-9ae7-00224893374f&typename=contact

// For Melliio Kontos from Cross functional dev environment, with just contactId
data=cid:464a015f-1068-ee11-9ae7-00224893374f;ltype:2;&id=464a015f-1068-ee11-9ae7-00224893374f&typename=contact

// For Aaron Smith from Cross functional dev environment, with just contactId
data=cid:212e2192-bee4-ed11-8846-000d3ae016af;ltype:2;&id=212e2192-bee4-ed11-8846-000d3ae016af&typename=contact

// For Aaron Smith from Cross functional dev environment, with just personID and contactID in place
data=cid:212e2192-bee4-ed11-8846-000d3ae016af;pid:9500348H;ltype:2;&id=212e2192-bee4-ed11-8846-000d3ae016af&typename=contact

// For Abby Jones from CFT Test, with just personID and contactID in place
data=cid:433e0bbe-e3f5-ed11-8849-002248187f8f;pid:9500554P;ltype:2;&id=433e0bbe-e3f5-ed11-8849-002248187f8f&typename=contact

// For Abby Jones from CFT Test, with just personID and contactID in place
data=cid:433e0bbe-e3f5-ed11-8849-002248187f8f;ltype:2;&id=433e0bbe-e3f5-ed11-8849-002248187f8f&typename=contact&_api_base_url=https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1

Working Link -
http://127.0.0.1:5500/genogram/app_genogram.html?data=cid:433e0bbe-e3f5-ed11-8849-002248187f8f;ltype:5;&id=433e0bbe-e3f5-ed11-8849-002248187f8f&typename=contact&_api_base_url=https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1

http://127.0.0.1:5500/genogram/app_genogram.html?

$select=hs_personid,hs_age

{{CRM_ENDPOINT}}/api/data/v9.1/hs_genogramversions?$filter=(hs_person/contactid eq 464a015f-1068-ee11-9ae7-00224893374f)&$select=hs_genogramversionid

https://unify-dev17.crm6.dynamics.com/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id=d210531e-1670-ee11-8179-00224893374f&Full=true

https://unify-dev17.crm6.dynamics.com/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id=b0f3c69a-1a70-ee11-8179-00224893374f&Full=true

https://unify-dev17.crm6.dynamics.com/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id=37fb2ad6-1a70-ee11-8179-00224893374f&Full=true

http://127.0.0.1:5500/genogram/app_genogram.html?data=cid:d625f9a2-e69e-ee11-be37-000d3ae17410;ltype:5;&id=d625f9a2-e69e-ee11-be37-000d3ae17410&typename=contact&_api_base_url=https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1


To load the client token
python3 ../client-loader/login.py CROSS-FUNC-TEST

npm start