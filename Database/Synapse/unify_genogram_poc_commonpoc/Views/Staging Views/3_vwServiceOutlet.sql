 
CREATE or ALTER  VIEW [dbo].[vw_ServiceOutlet] AS
 
  SELECT  
		[ServieOutlet Key] = dim.accountid
		,[Service Outlet] = dim.name
		,[Service Outlet AlternateName]=dim.hs_alternatename
		,[ServiceProvider Key] = dim.Parentaccountid
		,[Service Provider]=dimParent.name
		,[Service outlet service typeid] = dim.hs_servicetype
		,[Service outlet service type] = dimServiceType.Localizedlabel
		,[Business Unit Region Key] = dim.hs_businessunitregion
		,[Business Unit Region]= dimBu.name

		
FROM  [dbo].[vw_raw_unify_account_current] dim
LEFT JOIN  [dbo].[vw_raw_unify_account_current] dimParent on dimParent.AccountID =dim.Parentaccountid
INNER JOIN  [dbo].[vw_raw_unify_hs_organisationtype_current] dimOrgType on dimOrgType.hs_organisationtypeid = dim.hs_organisationtype
LEFT JOIN  [dbo].[OptionSetMetadata] dimServiceType on dimServiceType.[option] = dim.hs_servicetype 
																											and   OptionSetName ='hs_servicetype'	AND EntityName ='account'
LEFT  JOIN  [dbo].[vw_raw_unify_businessunit_current] dimBu on dimBu.id= dim.hs_businessunitregion
Where dimOrgType.hs_name ='Service Outlet'

	
GO


