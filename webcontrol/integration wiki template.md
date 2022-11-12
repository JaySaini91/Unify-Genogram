# Overview


# Requirements
## Functional Requirements


# Non-Functional Requirements


# Related Designs


# Interfaces
## Overview

| ID | Group |Interface | Provider | Client(s) | Protocol [Payload] | Responsible | Schedule |
|--|--|--|--|--|--|--|--|
| UNY-CM-MHS-001 | YJCM | **POSTMHSAssessmentRequest**| MHS | Unify (D365) | HTTPS/REST [JSON] |  | **In progress** |
| UNY-CM-MHS-002 | YJCM | **UpdateMHSScore**| Unify (D365) | EIP | HTTPS/REST [JSON] | Program Development Team | **In progress** |


## Interfaces
### Global Details

|Topic	|Detail|Notes|
|--|--|--|--|
|Authentication URL **[Dev/Test]**|https://login.microsoftonline.com/95b907c2-752b-4850-88ad-86939ce522f0/oauth2/token|
|Authentication Token Parameter **[Dev/Test]**|access_token|
|Authentication Information **[Dev/Test]**| client_secret (in Password Vault), grant_type=client_credentials, client_id=d8534a64-41b5-4252-afd7-64a065e7d9e7, resource=6cdbcf4d-f121-42e9-b3b7-854142d4bae1|
|URL **[Dev/Test]**|https://api-test.csyw.qld.gov.au/systest|
|Version|Original, v1, v2 (Per API)|
|Headers|Authorization (OAuth2 Bearer Token), Ocp-Apim-Subscription-Key, correlationId, username|

### Interface UNY-CM-MHS-001 - POSTMHSAssessmentRequest
| Topic | Detail | Notes |
|--|--|--|
| Specification| https://app.swaggerhub.com/apis-docs/csyw.qld/mhs/1.5SPEC | |
| Method | POST | |
| URI | /mhs​/case/caseid |  |

### Interface UNY-CM-MHS-002 - UpdateMHSScore
| Topic | Detail | Notes |
|--|--|--|
| Specification| https://app.swaggerhub.com/apis-docs/csyw.qld/stis.read/1.5SPEC | |
| Method | GET | |
| URI | /mhs/cases/caseid [TBD] |  |


# Questions
