

CREATE or ALTER  VIEW [dbo].[vw_carer] AS
select 
		c.id
		,c.hs_name as carername
	 	,rs.LocalizedLabel as RelationshiptoSubjectChild
		,c.hs_carerentitytype
		,c.hs_type
		,c.hs_carerentitystatus
		,ac.name as carerentity_serviceoutletname
		
			
	 
from 
	dbo.[vw_raw_unify_hs_carer_current] c
	
	
	LEFT JOIN dbo.[vw_raw_unify_account_current] ac on ac.id = c.hs_serviceoutlet
	
	LEFT JOIN dbo.optionsetmetadata  rs on c.hs_relationshiptosubjectchild = rs.[option] and rs.EntityName= 'hs_carer' and rs.OptionSetName='hs_relationshiptosubjectchild'

 