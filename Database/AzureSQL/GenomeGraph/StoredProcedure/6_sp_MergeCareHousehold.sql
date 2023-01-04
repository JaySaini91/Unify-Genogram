CREATE OR ALTER Procedure dbo.sp_MergeCareHousehold
AS

BEGIN

	SET NOCOUNT ON;

	 
	
	Merge dbo.CarerHouseholds as Tgt
	USING ( Select * from
				( Select 
					(Select $node_id From dbo.Carer where id= s.carerid) as from_id
				   ,( Select $node_id From dbo.HouseHold where id= s.id) as to_id
				   
				    ,s.hs_relationshiptocarer
				    
				 FROM dbo.stg_householdchildyoungpersoninformation s
				 
				  
				) t
			where t.from_id is not null
			and t.to_id is not null) as Src
    ON (tgt.$from_id = src.from_id and tgt.$to_id = src.to_id )
	WHEN MATCHED THEN
		Update SET tgt.RelationshipToCarer = src.hs_relationshiptocarer
		 
		
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT ($from_id
			,$to_id
			,RelationshipToCarer
			 )
	Values(src.from_id
		  ,src.to_id
		  ,src.hs_relationshiptocarer
		  )
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END

