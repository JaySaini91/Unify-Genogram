 
 CREATE or ALTER  VIEW [dbo].[vw_Placement] AS

Select s.id
,s.hs_carerorcareservicename
,s.hs_person
,s.PersonName
,s.hs_startdate
,s.hs_enddate
,s.hs_locationtype
,s.Eventtype
From (
		select ch.id
		,ch.hs_carerorcareservicename
		,ch.hs_person
		,con.fullname as PersonName
		,hs_startdate
		,hs_enddate
		,ch.hs_locationtype
		,opm.LocalizedLabel as EventType
		,Row_Number()  over (Partition by ch.hs_carerorcareservicename,ch.hs_person order by ch.hs_startdate desc) as LatestPlacementRank
		
		
		from dbo.[vw_raw_unify_hs_carearrangementhistory_current] ch
		left join dbo.optionsetmetadata opm on opm.[option]  = ch.hs_locationtype and opm.EntityName='hs_carearrangementhistory' and opm.OptionsetName = 'hs_locationtype'
		LEFT JOIN dbo.[vw_raw_unify_contact_current] con on con.id =ch.hs_person
		WHERE hs_enddate is null
		and ch.hs_locationtype=1

 ) s 
 where s.LatestPlacementRank=1
