CREATE OR ALTER Procedure dbo.sp_MergeCarer
AS
BEGIN

	SET NOCOUNT ON;

	Merge dbo.carer as Tgt
	USING ( Select id
					,carername
	 				,hs_carerentitytype
					,hs_type
					,hs_carerentitystatus
					,carerentity_serviceoutletname
			From dbo.stg_carer) as Src
    ON (tgt.Id = src.ID)
	WHEN MATCHED THEN
		Update SET tgt.carername = src.carername
		,tgt.hs_carerentitytype = Src.hs_carerentitytype
		,tgt.hs_type = Src.hs_type
		,tgt.hs_carerentitystatus = Src.hs_carerentitystatus
		,tgt.carerentity_serviceoutletname = Src.carerentity_serviceoutletname
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT (id
			,carername
	 		,hs_carerentitytype
			,hs_type
			,hs_carerentitystatus
			,carerentity_serviceoutletname)
	Values(src.id
		  ,src.carername
	 	  ,src.hs_carerentitytype
		  ,src.hs_type
		  ,src.hs_carerentitystatus
		  ,src.carerentity_serviceoutletname)
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END;