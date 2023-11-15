IF NOT EXISTS(Select * from sys.external_data_sources where name='datasource_lakedatabase')
Begin


CREATE EXTERNAL DATA SOURCE datasource_lakedatabase 
WITH (LOCATION = N'abfss://$(lakedatabasecontainer)@$(primary_storage_account).dfs.core.windows.net'
,CREDENTIAL =[https://$(primary_storage_account).dfs.core.windows.net/$(lakedatabasecontainer)])
END