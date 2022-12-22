 
CREATE  OR ALTER View [dbo].[vwRelationship] 
AS

select 
 [RelationshipFrom]=inv.hs_person
 ,[RelationshipTo]=inv.hs_preferredname
 ,[RelationshipType]=invrole.hs_name
,[FromDate]=inv.hs_startdate
,[ToDate]=inv.hs_enddate
,[IsCurrent]= Case when Coalesce(Hs_current,'True') = 'True' then 'True' else 'False' end

 from (Select 
			distinct 
				hs_person
				, hs_preferredname
				, hs_involvementrole
				, hs_startdate
				,hs_enddate
				,hs_current 
 FROM 
	 dbo.vw_raw_unify_hs_involvedperson_current)inv
 Left join 
		dbo.vw_raw_unify_hs_involvementrole_current invrole on invrole.hs_involvementroleid = inv.hs_involvementrole
 WHERE 
	inv.hs_preferredname is not null
 and inv.hs_person is not null



 
 

