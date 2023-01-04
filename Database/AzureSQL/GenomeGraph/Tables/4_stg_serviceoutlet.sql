Create Table dbo.stg_serviceoutlet(
               [ServiceOutletKey]  UNIQUEIDENTIFIER primary key
		        ,[ServiceOutlet]  varchar(640)
		        ,[ServiceOutletAlternateName] varchar(400)
		        ,[ServiceProviderKey] uniqueidentifier
		        ,[ServiceProvider] varchar(640)
		        ,[ServiceOutletServiceTypeid] bigint
		        ,[ServiceOutletServiceType] varchar(700)
		        ,[BusinessUnitRegionKey] uniqueidentifier
		            ,[BusinessUnitRegion] varchar(640)
                )