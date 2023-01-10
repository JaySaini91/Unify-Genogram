CREATE OR ALTER Procedure dbo.sp_MergeRelationships
AS

BEGIN

	SET NOCOUNT ON;

	Merge dbo.Relationships as Tgt
	USING ( Select * from
				( Select 
					(Select $node_id From dbo.person where id= s.RelationshipFrom) as from_id
				   ,(Select $node_id From dbo.person where id= s.RelationshipTo) as to_id
				   ,s.RelationshipType
				   ,s.FromDate
				   ,s.ToDate
				   ,s.IsCurrent
				   ,s.EcoMapLevel
			From dbo.stg_relationships s
			WHERE s.RelationshipType IS NOT NULL
			and s.RelationshipTo IS NOT NULL
			and s.RelationshipFrom IS NOT NULL) t
			where t.from_id is not null
			and t.to_id is not null) as Src
    ON (tgt.$from_id = src.from_id and tgt.$to_id = src.to_id and tgt.RelationshipType = src.RelationshipType AND tgt.EcoMapLevel = Src.EcoMapLevel)
	WHEN MATCHED THEN
		Update SET tgt.RelationshipType = src.RelationshipType
		,tgt.FromDate = Src.FromDate
		,tgt.ToDate = Src.ToDate
		,tgt.IsCurrent = Src.IsCurrent
		,tgt.EcoMapLevel = Src.EcoMapLevel
		
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT ($from_id
			,$to_id
			,RelationshipType
			,FromDate
			,ToDate
			,IsCurrent
			,EcoMapLevel)
	Values(src.from_id
		  ,src.to_id
		  ,src.RelationshipType
		  ,src.FromDate
		  ,src.ToDate
		  ,src.IsCurrent
		  ,src.EcoMapLevel)
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END;

