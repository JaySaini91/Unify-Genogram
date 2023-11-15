CREATE OR ALTER Procedure dbo.sp_MergePlacements
AS

BEGIN

	SET NOCOUNT ON;
    
	Merge dbo.Placements as Tgt
	USING (  Select * from
				( Select 
					(Select $node_id From dbo.person where id= s.hs_person) as from_id
				   ,( SELECT nodeid from 
				   		( Select $node_id as nodeid From dbo.ServiceOutlet where id= COALESCE(so.ServiceOutletKey,cast('00000000-0000-0000-0000-000000000000' as UNIQUEIDENTIFIER))
				     		UNION
					 	   SELECT $node_id as nodeid From dbo.carer where id= COALESCE(c.id,cast('00000000-0000-0000-0000-000000000000' as UNIQUEIDENTIFIER))
						) nt 
						where nt.nodeid is not null
						) as to_id
				   
				    ,CASE when so.ServiceOutletKey is not null THEN 'Service Outlet'
		  				WHEN c.id is not null then 'Carer'
					 END as PlacementType
				    
				 FROM dbo.stg_placements s
				 LEFT JOIN dbo.stg_serviceoutlet so on s.hs_carerorcareservicename = so.ServiceOutletAlternateName
				 LEFT JOIN dbo.stg_carer c on s.hs_carerorcareservicename =c.carername
				 WHERE s.hs_enddate is Null
				 AND s.hs_carerorcareservicename is not null
				) t
			where t.from_id is not null
			and t.to_id is not null) as Src
    ON (tgt.$from_id = src.from_id and tgt.$to_id = src.to_id )
	WHEN MATCHED THEN
		Update SET tgt.PlacementType = src.PlacementType
		 
		
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT ($from_id
			,$to_id
			,PlacementType
			 )
	Values(src.from_id
		  ,src.to_id
		  ,src.PlacementType
		  )
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END

