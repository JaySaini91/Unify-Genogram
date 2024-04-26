using System;
using System.Net;
using CSYW.Unify.Common.Framework.Xrm;
using CSYW.Unify.Common.Shared.Integration;
using CSYW.Unify.Genogram.Shared.Models;
using CSYW.Unify.Genogram.Shared.Processors;
using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.Genogram.Plugins.GenogramVersion
{
    /// <summary>
    /// Custom API plugin for general Genogram Version functionality.
    /// </summary>
    public class GenogramVersionApi : ApiPluginBase
    {
        private readonly string pluginFullName = typeof(GenogramVersionApi).FullName;
        public const string CreateGenogramVersionApi_messageName = "hs_creategenogramversionapi";
        public const string CreateGenogramVersionApi_RequestParameterName_personId = "personId";
        public const string CreateGenogramVersionApi_RequestParameterName_contactId = "contactId";
        public const string CreateGenogramVersionApi_RequestParameterName_type= "type";
        public const string CreateGenogramVersionApi_RequestParameterName_sourceData = "sourceData";
        public const string CreateGenogramVersionApi_RequestParameterName_imageData = "imageData";
        public const string CreateGenogramVersionApi_RequestParameterName_comments = "comments";
        public const string CreateGenogramVersionApi_ResponseParameterName_genogramVersionId = "genogramVersionId";
        public const string CreateGenogramVersionApi_ResponseParameterName_result = "result";

        /// <summary>
        /// Default plugin entry method.
        /// </summary>
        /// <param name="processService">Plugin Process Service that encapsulates the plugin runtime context</param>
        protected override void ExecuteProcess(PluginProcessService processService)
        {
            const string funcName = nameof(ExecuteProcess);
            try
            {
                if (CreateGenogramVersionApi_messageName.Equals(processService.MessageName)) // Note: custom apis run in 30 (main) stage.
                {
                    CreateGenogramVersionApi(processService);
                }
            }
            catch (Exception ex)
            {
                HandleException(processService, ex, nameof(GenogramVersionApi), funcName,
                    CreateGenogramVersionApi_ResponseParameterName_result, pluginFullName);
            }
        }

        /// <summary>
        /// Handles the Create Genogram Version custom api call.
        /// </summary>
        /// <param name="processService">Plugin Process Service that encapsulates the plugin runtime context</param>
        protected Guid? CreateGenogramVersionApi(PluginProcessService processService)
        {
            const string funcName = nameof(CreateGenogramVersionApi);

            // Default to the result output field.
            var resultDto = new ProblemDetails()
            {
                Status = HttpStatusCode.OK // 200.
            };

            var resultJsonStr = ApiHelper.ConvertDtoToJson(resultDto);
            processService.OutputParameters.Add(CreateGenogramVersionApi_ResponseParameterName_result, resultJsonStr);

            // Get the input parameters. 
            var personGuid = (Guid?)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_contactId);
            var personRefId = (string)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_personId);
            var type = (OptionSetValue)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_type);
            var sourceData = (string)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_sourceData);
            var imageDataStr = (string)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_imageData); // In base 64 encode format.
            var comments = (string)processService.GetInputParameter(CreateGenogramVersionApi_RequestParameterName_comments);

            // Get the type. Default is Genogram. 
            Entities.hs_genogramversion_hs_type diagramType;
            if (type == null)
            {
                diagramType = Entities.hs_genogramversion_hs_type.Genogram;
            }
            else if (typeof(Entities.hs_genogramversion_hs_type).IsEnumDefined(type.Value))
            {
                diagramType = (Entities.hs_genogramversion_hs_type)type.Value;
            }
            else
            {
                throw new InvalidPluginExecutionException($"Invalid Genogram Version type {type}");
            }

            // Deserialise the input parameters.
            byte[] pictureImage = null;
            if (!string.IsNullOrWhiteSpace(imageDataStr)) pictureImage = DecodeBase64ToByteArray(imageDataStr);

            // Get the data for the specified carers.
            var genogramVersionBL = processService.GetProcessor<GenogramVersionProcessor<PluginRuntimeContext>>();
            Guid? genogramVersionId = genogramVersionBL.CreateGenogramVersion(
                personGuid: personGuid,
                personRefId: personRefId,
                diagramType: diagramType,
                pictureImage: pictureImage,
                sourceData: sourceData,
                comments: comments
            );

            if (genogramVersionId != null)
            {
                processService.Trace($"{funcName}: A Genogram Version record was created was id {genogramVersionId}");
                processService.OutputParameters.Add(CreateGenogramVersionApi_ResponseParameterName_genogramVersionId, genogramVersionId);
            }
            else
            {
                processService.Trace($"{funcName}: No Genogram Version record was created");

                // TO DO: Include the actual cause.
                resultDto = new ProblemDetails()
                {
                    Status = HttpStatusCode.BadRequest,
                    Title = "Unable to create a Genogram Version record",
                    Detail = $"No Genogram Version record id returned from {nameof(GenogramVersionApi)}:{funcName}",
                    Type = null,
                    Instance = null
                };
            }

            resultJsonStr = ApiHelper.ConvertDtoToJson(resultDto);
            processService.OutputParameters[CreateGenogramVersionApi_ResponseParameterName_result] = resultJsonStr;

            return genogramVersionId;
        }

        /// <summary>
        /// Convert the request DTO to json so it can be used as a request payload for a external api.
        /// </summary>
        /// <param name="requestDTO">The DTO to convert</param>
        /// <returns>Json as a string</returns>
        public static string ConvertRequestDtoToJson<T>(T requestDTO, bool indent = true)
        {
            return ApiHelper.ConvertRequestDtoToJson(requestDTO, indent: indent, convertEnumsToString: true);
        }

        /// <summary>
        /// Convert the request DTO to json so it can be used as a request payload for a external api.
        /// </summary>
        /// <param name="requestDTO">The DTO to convert</param>
        /// <returns>Json as a string</returns>
        public static T ConvertResponseJsonToDto<T>(string responseJsonStr)
        {
            return (T)ApiHelper.ConvertResponseJsonToDto(responseJsonStr, typeof(T));
        }

        /// <summary>
        /// Helper method to encode binary to base 64 text.
        /// </summary>
        public static string EncodeToBase64(byte[] content)
        {
            if (content == null) return null;
            return System.Convert.ToBase64String(content);
        }

        /// <summary>
        /// Helper method to encode text to base 64 text.
        /// </summary>
        public static string EncodeToBase64(string text)
        {
            if (text == null) return null;
            var textBytes = System.Text.Encoding.UTF8.GetBytes(text);
            return System.Convert.ToBase64String(textBytes);
        }

        /// <summary>
        /// Helper method to decode base 64 text to a byte array.
        /// </summary>
        public static byte[] DecodeBase64ToByteArray(string base64)
        {
            if (base64 == null) return new byte[0];
            return System.Convert.FromBase64String(base64);
        }
    }
}