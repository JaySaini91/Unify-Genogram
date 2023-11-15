
CREATE or ALTER  VIEW [dbo].[vw_householdchildyoungpersoninformation] AS

SELECT hp.id
,hp.hs_personlookup as personid
,con.fullname as PersonName
,opm.LocalizedLabel as PersonType
,hp.hs_carer as carerid 
,c.hs_name as CarerName
,hp.hs_relationshiptocarer
,ad.hs_name as [Address]
,hp.hs_carerorcareservicename

FROM
	dbo.[vw_raw_unify_hs_householdchildyoungpersoninformation_current] hp
LEFT JOIN dbo.Optionsetmetadata opm on opm.[option] = hp.hs_persontype 
									AND opm.EntityName ='hs_householdchildyoungpersoninformation'
									AND opm.OptionSetName='hs_persontype'

LEFT JOIN dbo.[vw_raw_unify_hs_address_current] ad on ad.id = hp.hs_physicallocationaddress
LEFT JOIN dbo.[vw_raw_unify_hs_carer_current] c on c.id = hp.hs_carer
LEFT JOIN dbo.[vw_raw_unify_contact_current] con on con.id =hp.hs_personlookup



 
 