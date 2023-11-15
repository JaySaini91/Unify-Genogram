CREATE OR ALTER Procedure dbo.sp_MergeServiceOutlet
AS
BEGIN

	SET NOCOUNT ON;

	Merge dbo.ServiceOutlet as Tgt
	USING ( Select [ServiceOutletKey] as ID  
		        ,[ServiceOutlet]   
		        ,[ServiceOutletAlternateName]  
		        ,[ServiceProvider]  
		        ,[ServiceOutletServiceType]  
		        ,[BusinessUnitRegion]  
			From dbo.stg_serviceoutlet) as Src
    ON (tgt.Id = src.ID)
	WHEN MATCHED THEN
		Update SET tgt.ServiceOutlet = src.ServiceOutlet
		,tgt.ServiceOutletAlternateName = Src.ServiceOutletAlternateName
		,tgt.ServiceProvider = Src.ServiceProvider
		,tgt.ServiceOutletServiceType = Src.ServiceOutletServiceType
		,tgt.BusinessUnitRegion = Src.BusinessUnitRegion
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT ([ID]  
		        ,[ServiceOutlet]   
		        ,[ServiceOutletAlternateName]  
		        ,[ServiceProvider]  
		        ,[ServiceOutletServiceType]  
		        ,[BusinessUnitRegion] )
	Values(src.[ID]  
		   ,src .[ServiceOutlet]   
		    ,src.[ServiceOutletAlternateName]  
		    ,src.[ServiceProvider]  
		    ,src.[ServiceOutletServiceType]  
		    ,src.[BusinessUnitRegion] )
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END;

