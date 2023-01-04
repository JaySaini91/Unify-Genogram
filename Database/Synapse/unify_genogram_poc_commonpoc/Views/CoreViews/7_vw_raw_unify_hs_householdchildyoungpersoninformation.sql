CREATE or ALTER VIEW [dbo].[vw_raw_unify_hs_householdchildyoungpersoninformation_current] AS 

	 
		SELECT * FROM (
        SELECT  *
            , IsCurrent = CASE WHEN ROW_NUMBER() OVER (PARTITION BY Id ORDER BY VersionNumber DESC) = 1 THEN 1 ELSE 0 END
          FROM [dataverse_unifydevelop_unqf012344d4ff642aa873915de62f17].[dbo].[hs_householdchildyoungpersoninformation]
		  
        ) T
WHERE IsCurrent = 1
AND COALESCE(IsDelete, 'False') = 'False'
 