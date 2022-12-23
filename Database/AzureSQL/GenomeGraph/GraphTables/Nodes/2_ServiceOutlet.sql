CREATE Table ServiceOutlet ( 
               [ID]  UNIQUEIDENTIFIER primary key
		        ,[ServiceOutlet]  varchar(640)
		        ,[ServiceOutletAlternateName] varchar(400)
		        ,[ServiceProvider] varchar(640)
		        ,[ServiceOutletServiceType] varchar(700)
		        ,[BusinessUnitRegion] varchar(640)) as Node