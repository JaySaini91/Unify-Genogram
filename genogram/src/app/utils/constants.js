export var SETTING_MODE_CRM = 'crm'
export var SETTING_MODE_GRAPH = 'graph'
export var REL_FATHER = "Father"
export var REL_MOTHER = "Mother"
export var REL_HUSBAND = "Husband"
export var REL_WIFE = "Wife"
export var REL_SON = "Son"
export var REL_DAUGHTER =  "Daughter"
export var REL_BROTHER = "Brother"
export var REL_SISTER = "Sister"
export var REL_COUSIN = "Cousin"
export var LOAD_TYPE_UNIFY_NAVIGATION = 1
export var LOAD_TYPE_UNIFY_PERSON_PROFILE = 2
export var LOAD_TYPE_UNIFY_GENOGRAM_VERSION = 3
export var LOAD_TYPE_UNIFY_CASE_PROFILE = 4
export var LOAD_TYPE_STAND_ALONE = 5
export var CLIENT_SETTING_CONTACT_ID = "contact_id";
export var CLIENT_SETTING_PERSON_ID = "person_id";
export var CLIENT_SETTING_LOAD_TYPE = "load_type";
export var CLIENT_SETTING_CONTEXT = "context";
export var CLIENT_SETTING_SOURCE_ENTITY_ID = "source_entity_id";
export var CLIENT_SETTING_SOURCE_ENTITY_TYPE = "source_entity_type";
export var CLIENT_SETTING_API_BASE_URL = "_api_base_url";
export const GENO_VERSION_OBJECT_TYPE_GENOGRAM =  717710000;
export const GENO_VERSION_OBJECT_TYPE_ECOMAP =  717710001;
export const GENDER_IDENTITY = {
    FEMALE : "Female / Girl / Woman",
    MALE : "Male / Boy / Man",
    NON_BINARY : "Non-binary",
    GENDER_NON_CONFORMING:"Gender non-conforming",
    BROTHERBOY:"Brotherboy",
    SISTERGIRL:"Sistergirl",
    AGENDER:"Agender",
    GENDERQUEER:"Genderqueer",
    NOT_YET_ASKED:"Not yet asked",
    PREFER_NOT_TO_SAY:"Prefer not to say",
    NOT_LISTED:"Not listed"

}

export const ECOMAP_LEVEL = {
    LEVEL_1:717710000,
    LEVEL_2:717710001,
    LEVEL_3:717710002,
    LEVEL_4:717710003,

}

export const MEDICAL_CONDITIONS = {
    PHYSICAL : "Female / Girl / Woman",
    MENTAL : "Male / Boy / Man",
    ALCOHOL_DRUG_ABUSE : "Non-binary"

}

export const SEX_ASSIGNED_AT_BIRTH = {
    FEMALE : "Female",
    MALE : "Male",
    INTERSEX : "Intersex",
    NOT_YET_ASKED:"Not yet asked",
    PREFER_NOT_TO_SAY:"Prefer not to say",
    PURPOSELY_LEFT_BLANK:"Purposely left blank"

}

export const CONNECTION_OBJECT_TYPE = {
    ORGANIZATION : 1,
    PERSON : 2

}


export const FATHER_MAP = ['Father',
    'Father - Aboriginal kin & Torres Strait Islander custom',
    'Father - Torres Strait Islander custom',
    'Father - Aboriginal kinship',
    'Father/Mother',
    'Father/Mother - Aboriginal kin & Torres Strait Islander custom',
    'Father/Mother - Aboriginal kinship',
    'Father/Mother - Torres Strait Islander custom',
    'Parent',
    //'Stepfather',
    //'Stepfather/Stepmother'
];

export const MOTHER_MAP = ['Mother',
    'Mother - Aboriginal kin & Torres Strait Islander custom',
    'Mother - Aboriginal kinship',
    'Mother - Torres Strait Islander custom',
    'Father/Mother',
    'Father/Mother - Aboriginal kin & Torres Strait Islander custom',
    'Father/Mother - Aboriginal kinship',
    'Father/Mother - Torres Strait Islander custom',
    'Parent',
    //'Stepmother',
    //'Stepfather/Stepmother'
    
    
];

export const SON_MAP = ['Son',
    'Son - Aboriginal kin & Torres Strait Islander custom',
    'Son - Aboriginal kinship',
    'Son - Torres Strait Islander custom',
    'Daughter/Son',
    'Daughter/Son - Aboriginal kin & Torres Strait Islander custom',
    'Daughter/Son - Aboriginal kinship',
    'Daughter/Son - Torres Strait Islander custom',
    //'Stepson',
    'Child'
    
];

export const DAUGHTER_MAP = ['Daughter',
    'Daughter - Aboriginal kin & Torres Strait Islander custom',
    'Daughter - Aboriginal kinship',
    'Daughter - Torres Strait Islander custom',
    'Daughter/Son',
    'Daughter/Son - Aboriginal kin & Torres Strait Islander custom',
    'Daughter/Son - Aboriginal kinship',
    'Daughter/Son - Torres Strait Islander custom',
    //'Stepdaughter',
    'Child'
];

export const HUSBAND_MAP = ['Husband',
    'De facto',
    'Partner',
    'Spouse/Partner',
    'Ex-partner',
    "Divorced",
"Widowed"
    
];

export const WIFE_MAP = ['Wife',
    'De facto',
    'Partner',
    'Spouse/Partner',
    "Divorced",
"Widowed"
];

export const BROTHER_MAP = ['Brother',
    'Brother/Sister',
    //'Stepbrother/Stepsister',
    'Half-brother',
    'Half-brother/Half-sister'
    
];

export const SISTER_MAP = ['Sister',
    'Brother/Sister',
    //'Stepbrother/Stepsister',
    'Half-sister',
    'Half-brother/Half-sister'
];


export const BIOLOGICAL_RELATIONSHIP_MAP = ['Father',
    'Father - Aboriginal kin & Torres Strait Islander custom',
    'Father - Torres Strait Islander custom',
    'Father - Aboriginal kinship',    
    'Stepfather',
    'Stepfather/Stepmother',
    'Mother',
    'Mother - Aboriginal kin & Torres Strait Islander custom',
    'Mother - Aboriginal kinship',
    'Mother - Torres Strait Islander custom',
    'Father/Mother',
    'Father/Mother - Aboriginal kin & Torres Strait Islander custom',
    'Father/Mother - Aboriginal kinship',
    'Father/Mother - Torres Strait Islander custom',
    'Parent',
    'Stepmother',
    'Stepfather/Stepmother',
    'Son',
    'Son - Aboriginal kin & Torres Strait Islander custom',
    'Son - Aboriginal kinship',
    'Son - Torres Strait Islander custom',
    'Daughter/Son',
    'Daughter/Son - Aboriginal kin & Torres Strait Islander custom',
    'Daughter/Son - Aboriginal kinship',
    'Daughter/Son - Torres Strait Islander custom',
    'Stepson',
    'Child',
    'Daughter',
    'Daughter - Aboriginal kin & Torres Strait Islander custom',
    'Daughter - Aboriginal kinship',
    'Daughter - Torres Strait Islander custom',
    'Stepdaughter',
    'Child',
    'Husband',
    'De facto',
    'Partner',
    'Spouse/Partner',
    'Ex-partner',
    'Wife',
    'Sibling',
    'Brother',
    'Brother/Sister',
    'Stepbrother/Stepsister',
    'Half-brother',
    'Half-brother/Half-sister',
    'Sister',
    'Half-sister'
    
];


export const BIOLOGICAL_RELATIONSHIP_MAP2 = 

["Aunt",
"Aunt/Uncle",
"Brother",
"Brother/Sister",
"Brother-in-law",
"Brother-in-law/Sister-in-law",
"Child",
"Cousin",
"Daughter",
"Daughter - Aboriginal kin & Torres Strait Islander custom",
"Daughter - Aboriginal kinship",
"Daughter - Torres Strait Islander custom",
"Daughter/Son",
"Daughter/Son - Aboriginal kin & Torres Strait Islander custom",
"Daughter/Son - Aboriginal kinship",
"Daughter/Son - Torres Strait Islander custom",
"Daughter-in-law",
"Daughter-in-law/Son-in-law",
"De facto",
"Ex-partner",
"Ex-partner's child",
"Father",
"Father",
"Father - Aboriginal kin & Torres Strait Islander custom",
"Father - Aboriginal kinship",
"Father - Torres Strait Islander custom",
"Father/Mother",
"Father/Mother - Aboriginal kin & Torres Strait Islander custom",
"Father/Mother - Aboriginal kinship",
"Father/Mother - Torres Strait Islander custom",
"Father-in-law",
"Father-in-law/Mother-in-law",
"Father's partner",
"Father's partner/Mother's partner",
"Granddaughter",
"Granddaughter/Grandson",
"Grandfather",
"Grandfather/Grandmother",
"Grandmother",
"Grandson",
"Great aunt",
"Great aunt/Great uncle",
"Great nephew",
"Great nephew/Great niece",
"Great niece",
"Great uncle",
"Great-granddaughter",
"Great-granddaughter/grandson",
"Great-grandfather",
"Great-grandfather/grandmother",
"Great-grandmother",
"Great-grandson",
"Guardian",
"Half-brother",
"Half-brother/Half-sister",
"Half-sister",
"Husband",
"Maternal granddaughter",
"Maternal granddaughter/Maternal grandson",
"Maternal grandfather",
"Maternal grandfather/Maternal grandmother",
"Maternal grandmother",
"Maternal grandson",
"Mother",
"Mother - Aboriginal kin & Torres Strait Islander custom",
"Mother - Aboriginal kinship",
"Mother - Torres Strait Islander custom",
"Mother-in-law",
"Mother's partner",
"Nephew",
"Nephew/Niece",
"Niece",
"Not specified",
"Other relative",
"Parent",
"Parent's ex-partner",
"Partner",
"Partner's daughter",
"Partner's daughter/Partner's son",
"Partner's son",
"Paternal granddaughter",
"Paternal granddaughter/Paternal grandson",
"Paternal grandfather",
"Paternal grandfather/Paternal grandmother",
"Paternal grandmother",
"Paternal grandson",
"Sibling",
"Sister",
"Sister-in-law",
"Son",
"Son - Aboriginal kin & Torres Strait Islander custom",
"Son - Aboriginal kinship",
"Son - Torres Strait Islander custom",
"Son-in-law",
"Spouse/Partner",
"Stepbrother",
"Stepbrother/Stepsister",
"Stepdaughter",
"Stepdaughter/Stepson",
"Stepfather",
"Stepfather/Stepmother",
"Stepmother",
"Stepsister",
"Stepson",
"Uncle",
"Unknown",
"Wife",
"Divorced",
"Widowed"]

export const RELATIONSHIP_EX_PARTNER = "Ex-partner";
export const RELATIONSHIP_DIVORCED = "Divorced";
export const RELATIONSHIP_WIDOWED = "Widowed";
export const RELATIONSHIP_DE_FACTO = "De facto";
export const RELATIONSHIP_PARTNER = "Partner";

export const LINK_EXPARTNERLIST = "expartnerlist";
export const LINK_DIVORCEDLIST = "divorcedlist";
export const LINK_WIDOWEDLIST = "widowedlist";
export const LINK_DEFACTOLIST = "defactolist";
export const LINK_PARTNEREDLIST = "partneredlist";

