 
CREATE or ALTER  VIEW [dbo].[vw_ServiceOutlet] AS
 
  SELECT  
		[ServiceOutletKey] = dim.accountid
		,[ServiceOutlet] = dim.name
		,[ServiceOutletAlternateName]=dim.hs_alternatename
		,[ServiceProviderKey] = dim.Parentaccountid
		,[ServiceProvider]=dimParent.name
		,[ServiceOutletServiceTypeid] = dim.hs_servicetype
		,[ServiceOutletServiceType] = dimServiceType.Localizedlabel
		,[BusinessUnitRegionKey] = dim.hs_businessunitregion
		,[BusinessUnitRegion]= dimBu.name

		
FROM  [dbo].[vw_raw_unify_account_current] dim
LEFT JOIN  [dbo].[vw_raw_unify_account_current] dimParent on dimParent.AccountID =dim.Parentaccountid
INNER JOIN  [dbo].[vw_raw_unify_hs_organisationtype_current] dimOrgType on dimOrgType.hs_organisationtypeid = dim.hs_organisationtype
LEFT JOIN  [dbo].[OptionSetMetadata] dimServiceType on dimServiceType.[option] = dim.hs_servicetype 
																											and   OptionSetName ='hs_servicetype'	AND EntityName ='account'
LEFT  JOIN  [dbo].[vw_raw_unify_businessunit_current] dimBu on dimBu.id= dim.hs_businessunitregion
Where dimOrgType.hs_name ='Service Outlet'

	
 


