



Create Or ALTER   view [dbo].[vwPerson]
as

WITH dimCulturalIdentity AS (
	SELECT [Cultural Identity Id]
	     , [Cultural Identity]
		 , [Cultural Identity Order]
		 = [Cultural Identity Group Order] + ROW_NUMBER() OVER (PARTITION BY [Cultural Identity Group Order] ORDER BY [Cultural Identity])
		 , [Cultural Identity Group]
		 , [Cultural Identity Group Order]
	  FROM (
		  SELECT  Distinct [Cultural Identity Id] = COALESCE([Option], -1)
			   , [Cultural Identity] = COALESCE([LocalizedLabel], '---')
			   , [Cultural Identity Group]
			   = CASE WHEN [Option] IN (717710000, 717710001, 717710004) THEN 'Indigenous'    /* First Nations Peoples */
					  WHEN [Option] = 717710002 THEN 'Non-Indigenous' ELSE
				 'Not specified' END
			   , [Cultural Identity Group Order] 
			   = CASE WHEN [Option] IN (717710000, 717710001, 717710004) THEN 100
				 WHEN [Option] = 717710002 THEN 200 
				 WHEN [Option] IS NULL THEN 1000 ELSE
				 900 END
 			FROM [dbo].[GlobalOptionsetMetadata] 
	       WHERE [OptionSetName] = 'hs_culturalbackground'
	     ) T
	UNION 
	SELECT [Cultural Identity Id] = -1
	     , [Cultural Identity] = '---'
		 , [Cultural Identity Order] = 999
		 , [Cultural Identity Group] = 'Not specified'
		 , [Cultural Identity Group Order] = 900

  )
 
  SELECT [ID] = dim.Id 
       , [PersonID] = dim.[hs_personid]
       , [Name] = dim.fullname
	   , [Gender] = COALESCE(dimSex.hs_name, 'Unknown')
	   , [Age] = CONVERT(INT, FLOOR(CONVERT(FLOAT, DATEDIFF(DAY,dim.hs_birthdate,GETDATE())) / 365.25))  
	   , [CulturalStatus] = COALESCE(dimCulturalIdentity.[Cultural Identity], 'Not Specified')
	   , [PrimaryContactAddress] =dimPrimaryAddress.hs_name
	  
	FROM  [dbo].[vw_raw_unify_contact_current] dim
		LEFT OUTER JOIN [dbo].[vw_raw_unify_hs_address_current] dimPrimaryAddress
	  ON dim.hs_primaryaddress = dimPrimaryAddress.Id
	
	LEFT OUTER JOIN  [dbo].[vw_raw_unify_hs_genderreference_current] dimSex
	  ON dim.hs_sexref = dimSex.Id 
	LEFT OUTER JOIN dimCulturalIdentity
	 ON COALESCE(dim.hs_culturalbackground, -1) = dimCulturalIdentity.[Cultural Identity Id] 

 
 
GO


