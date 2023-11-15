



Create or Alter View dbo.GlobalOptionsetMetadata
as
select 

[EntityName], 
	[OptionSetName] ,
	[Option] ,
	[IsUserLocalizedLabel] ,
	[LocalizedLabelLanguageCode],
	[LocalizedLabel],
	[GlobalOptionSetName]
From  OPENROWSET (
	BULK 'Microsoft.Athena.TrickleFeedService/*-EntityMetadata.json',
	 FORMAT = 'csv',
        FIELDTERMINATOR ='0x0b',
        FIELDQUOTE = '0x0b',
        ROWTERMINATOR = '0x0b',
	DATA_SOURCE = 'datasource_lakedatabase'
	) WITH (doc nvarchar(max)) as rows
	CROSS APPLY OPENJSON(doc,'$.GlobalOptionSetMetadata')
 WITH (
	[EntityName] [varchar](128) '$.EntityName',
	[OptionSetName] [varchar](128) '$.OptionSetName',
	[Option] [bigint] '$.Option',
	[IsUserLocalizedLabel] [varchar](6) '$.IsUserLocalizedLabel',
	[LocalizedLabelLanguageCode] [bigint] '$.LocalizedLabelLanguageCode',
	[LocalizedLabel] [varchar](700) '$.LocalizedLabel',
	[GlobalOptionSetName] [varchar](128) '$.GlobalOptionSetName'
	


	)

