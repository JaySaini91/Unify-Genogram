Create Table dbo.stg_serviceoutlet(
               [ServieOutletKey]  UNIQUEIDENTIFIER primary key
		        ,[ServiceOutlet]  varchar(200)
		        ,[ServiceOutletAlternateName] varchar(200)
		        ,[ServiceProviderKey] uniqueidentifier
		        ,[ServiceProvider] varchar(200)
		        ,[ServiceOutletServiceTypeid] uniqueidentifier
		        ,[ServiceOutletServiceType] varchar(200)
		        ,[BusinessUnitRegionKey] uniqueidentifier
		            ,[BusinessUnitRegion] varchar(200)
                )