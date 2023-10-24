using System;
using Newtonsoft.Json;
using Newtonsoft.Json.Converters;
using Newtonsoft.Json.Serialization;

namespace CSYW.Unify.Common.Shared.Integration
{
    /// <summary>
    /// A helper class for APIs.
    /// This is a cut-down version of the equivalent class in CFR.
    /// </summary>
    public static class ApiHelper
    {
        /// <summary>
        /// Convert the request DTO to json so it can be used as a request payload for a external api.
        /// </summary>
        /// <param name="requestDto">DTO to convert</param>
        /// <param name="excludeNulls">Indicates if null should be excludes.
        /// Defaults to true.</param>
        /// <param name="ignoreDefaults">Indicates if default values should be ignored.
        /// If true then make sure the fields have a DefaultValue annotation, e.g. "DefaultValue(204)]", if their default value is not OOTB, otherwise it will use the OOTB default value. 
        /// Defaults to *true*.</param>
        /// <param name="indent">Indicates if the json should be indented.
        /// Defaults to false.</param>
        /// <param name="convertEnumsToString">Indicates if enums should be converted to strings instead of ints.
        /// Default is ints not strings, e.g. convert to 'gender": "male' instead of '"gender": 2'</param>
        /// <param name="camelCaseEnums">Converts the name of enums to camel case, if true and convertEnumsToString is true.
        /// Default is false.</param>
        /// <returns>Json as a string</returns>
        public static string ConvertRequestDtoToJson<T>(T requestDto,
            bool excludeNulls = true, bool ignoreDefaults = true, bool indent = true, bool convertEnumsToString = false, bool camelCaseEnums = false)
        {
            return ConvertDtoToJson(requestDto,
                excludeNulls: excludeNulls,
                ignoreDefaults: ignoreDefaults,
                indent: indent,
                convertEnumsToString: convertEnumsToString,
                camelCaseEnums: camelCaseEnums);
        }

        /// <summary>
        /// Convert the request json payload from an external api to a DTO.
        /// </summary>
        /// <param name="requestJsonStr">The json to convert</param>
        /// <returns>DTO</returns>
        public static T ConvertRequestJsonToDto<T>(string requestJsonStr) where T : class
        {
            if (String.IsNullOrWhiteSpace(requestJsonStr)) return default; // Skip if there is no request details.

            return JsonConvert.DeserializeObject<T>(requestJsonStr);
        }

        /**
        /// <summary>
        /// Convert the response DTO to json so it can be used as a response payload for a external api.
        /// </summary>
        /// <param name="responseDto">DTO to convert</param>
        /// <param name="excludeNulls">Indicates if null should be excludes. Defaults to true.</param>
        /// <param name="ignoreDefaults">Indicates if default values should be ignored. Defaults to false.</param>
        /// <param name="indent">Indicates if the json should be indented. Defaults to false.</param>
        /// <param name="convertEnumsToString">Indicates if enums should be converted to strings instead of ints.
        ///     Default is ints not strings, e.g. convert to 'gender": "male' instead of '"gender": 2'</param>
        /// <param name="camelCaseEnums">Converts the name of enums to camel case, if true and convertEnumsToString is true. Default is false.</param>
        /// <returns>Json as a string</returns>
        public static string ConvertResponseDtoToJson<T>(ExternalApiBaseResponse<T> responseDto,
            bool excludeNulls = true, bool ignoreDefaults = false, bool indent = true, bool convertEnumsToString = false, bool camelCaseEnums = false)
        {
            return ConvertDtoToJson(responseDto,
                excludeNulls: excludeNulls,
                ignoreDefaults: ignoreDefaults,
                indent: indent,
                convertEnumsToString: convertEnumsToString,
                camelCaseEnums: camelCaseEnums);
        }
        */
        
        /// <summary>
        /// Convert the response json payload from an external api to a DTO.
        /// </summary>
        /// <param name="responseJsonStr">The json to convert</param>
        /// <returns>DTO</returns>
        public static T ConvertResponseJsonToDto<T>(string responseJsonStr) where T : class
        {
            if (String.IsNullOrWhiteSpace(responseJsonStr)) return default; // Skip if there is no request details.

            return JsonConvert.DeserializeObject<T>(responseJsonStr);
        }

        /// <summary>
        /// Convert the response json payload from an external api to a DTO.
        /// </summary>
        /// <param name="responseJsonStr">The json to convert</param>
        /// <returns>DTO</returns>
        public static object ConvertResponseJsonToDto(string responseJsonStr, Type type)
        {
            if (String.IsNullOrWhiteSpace(responseJsonStr)) return default; // Skip if there is no request details.

            return JsonConvert.DeserializeObject(responseJsonStr, type);
        }

        /// <summary>
        /// Convert the DTO to json so it can be used as a payload for an external api.
        /// </summary>
        /// <param name="dto">DTO to convert</param>
        /// <param name="excludeNulls">Indicates if null should be excludes.
        /// Defaults to true.</param>
        /// <param name="ignoreDefaults">Indicates if default values should be ignored.
        /// If true then make sure the fields have a DefaultValue annotation, e.g. "DefaultValue(204)]", if their default value is not OOTB, otherwise it will use the OOTB default value. 
        /// Defaults to false.</param>
        /// <param name="indent">Indicates if the json should be indented.
        /// Defaults to false.</param>
        /// <param name="camelCase">Indicates json fields should be converted to camel case.
        /// Defaults to false.</param>
        /// <param name="convertEnumsToString">Indicates if enums should be converted to strings instead of ints.
        /// Default is ints not strings, e.g. convert to 'gender": "male' instead of '"gender": 2'</param>
        /// <param name="camelCaseEnums">Converts the name of enums to camel case, if true and convertEnumsToString is true.
        /// Default is false.</param>
        /// <returns>Json as a string</returns>
        public static string ConvertDtoToJson(object dto,
            bool excludeNulls = true, bool ignoreDefaults = false, bool indent = true, bool camelCase = false, bool convertEnumsToString = false, bool camelCaseEnums = false)
        {
            if (dto == null) return null; // Skip if there are no details.

            var serialiseFormatting = (indent ? Formatting.Indented : Formatting.None);
            var serialiseSettings = new JsonSerializerSettings();

            if (excludeNulls) serialiseSettings.NullValueHandling = NullValueHandling.Ignore;  // OOTB default is Include.
            if (ignoreDefaults) serialiseSettings.DefaultValueHandling = DefaultValueHandling.Ignore; // OOTB default is Include.

            if (camelCase)
            {
                serialiseSettings.ContractResolver = new DefaultContractResolver()
                {
                    NamingStrategy = new CamelCaseNamingStrategy()
                };
            }

            if (convertEnumsToString)
            {
                if (camelCaseEnums) serialiseSettings.Converters.Add(new StringEnumConverter(new CamelCaseNamingStrategy()));
                else serialiseSettings.Converters.Add(new StringEnumConverter());
            }

            return JsonConvert.SerializeObject(dto, serialiseFormatting, serialiseSettings); // Convert DTO list to json string.
        }

        /// <summary>
        /// Clone the DTO object.
        /// </summary>
        /// <param name="dto">DTO to clone</param>
        /// <returns>Cloned DTO</returns>
        public static T CloneDto<T>(T dto)
        {
            // Clones the DTO by serialising then deserialising the object. This ensures it loses all references and build new ones.
            // An automapper would have been more efficient.
            if (dto == null) return default(T);

            string asJson = JsonConvert.SerializeObject(dto);
            return JsonConvert.DeserializeObject<T>(asJson);
        }
    }
}