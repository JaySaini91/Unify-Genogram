using CSYW.Unify.Common.Framework.Xrm.Test;
using CSYW.Unify.Genogram.Plugins.GenogramVersion;
using CSYW.Unify.Genogram.Shared.Models;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Microsoft.Xrm.Sdk;
using System;
using System.Net;

namespace CSYW.Unify.Genogram.Plugins.Debug
{
    /// <summary>
    /// Debug the Genogram Version API plugin.
    /// Tip: to manually convert an image file to base 64 use https://www.browserling.com/tools/image-to-base64
    /// </summary>
    [TestClass]
    public class GenogramVersionApiDebug : PluginTestBase
    {
        private const HttpStatusCode responseStatusOK = HttpStatusCode.OK; // 200

        private IServiceProvider serviceProvider;
        private FakePluginExecutionContext executionContext;
        private CSYW.Unify.Common.Framework.Xrm.RuntimeContext pluginContext;
        private CSYW.Unify.Common.Framework.Xrm.PluginProcessService processService;

        // Dev17- "Test Base 1"
        private readonly Guid personGuid1 = new Guid("dd746959-9968-ee11-9ae7-002248933de3"); 
        private readonly string personRefId1 = "9500007A";
        private const string pictureImageEncoded1 = "iVBORw0KGgoAAAANSUhEUgAAABMAAAATCAYAAAByUDbMAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAACVSURBVDhP7dGxCcYgEIZhB3MBe2sHcBZrK7dwAJcQLJ3AXrC4oBwh4B3585MyL3yV8hQq4MU+7Hm3WO997ZdYrJQCUkoQQqxZa29REmutnch1Wmu8QUdiIQQSm6u14q09EnPOkdBczhlv7ZFYjJGE5uYTcLEfoJTaIO89ntKx2BhjvZ0xZv1kSglP+Fjsnz7seS9iAAfAtzOYVzEC0wAAAABJRU5ErkJggg=="; // Small picture with a black dot in a whiteback ground.
        private readonly byte[] pictureImage1 = GenogramVersionApi.DecodeBase64ToByteArray(pictureImageEncoded1);
        private const string sourceData1 = @"{ ""diagram"" : { ""x"" : 200, ""y"" : ""250"" }";
        private const string comments1 = "Added another relative";
        private readonly OptionSetValue GenogramType = new OptionSetValue((int)Entities.hs_genogramversion_hs_type.Genogram);
        private readonly OptionSetValue EcomapType = new OptionSetValue((int)Entities.hs_genogramversion_hs_type.Ecomap);

        /// <summary>
        /// Runs before each test. 
        /// </summary>
        protected override void AdditionalSetup(FakePluginExecutionContext fakeExecutionContext)
        {
            // Get the fake D365 plugin handlers.
            serviceProvider = this.FakeServiceProvider;
            executionContext = this.FakeServiceProvider.PluginExecutionContext;
            pluginContext = this.FakeServiceProvider.GetPluginRuntimeContext(null);
            processService = this.FakeServiceProvider.GetPluginProcessService(null);

            executionContext.Stage = 30; // Custom API plugins run in the main stage(30).
        }
        
        /// <summary>
        /// Test/debug the plugin as if it was invoked by Create Genogram Version API (custom api).
        /// </summary>
        [TestMethod]
        public void Debug_CreateGenogramVersionApi_Sample()
        {
            // Invoke the plugin.
            var plugin = new GenogramVersionApi();
            bool isStatusOk = CreateGenogramVersionApi(plugin, GenogramVersionApi.CreateGenogramVersionApi_messageName,
                personGuid: personGuid1,
                personRefId: null,
                pictureImage: pictureImage1,
                type: EcomapType,
                sourceData: sourceData1,
                comments: comments1,
                out Guid? genogramVersionId,
                out ProblemDetails result);

            // Check there were no errors.
            Assert.IsTrue(isStatusOk, "OK status: "); //  + ApiHelper.ConvertDtoToJson(result));
            Assert.IsNotNull(genogramVersionId, "genogramVersionId");
        }

        /// <summary>
        /// Wrapper for the Create Genogram Version custom api call.
        /// </summary>
        /// <param name="personGuid">Person's guid</param>
        /// <param name="personRefId">Person's reference id</param>
        /// <param name="pictureImage">Picture image</param>
        /// <param name="sourceData">Source data as json</param>
        /// <param name="comments">User entered comments</param>
        /// <param name="genogramVersionId">OUT: Id of the new Genogram Version record</param>
        /// <param name="result">Result</param>
        /// <summary>
        /// <returns>True if result has an OK status</returns>
        private bool CreateGenogramVersionApi(GenogramVersionApi plugin, string messageName,
            Guid? personGuid,
            string personRefId,
 //         hs_genogramversion_hs_type diagramType,
            byte[] pictureImage,
            OptionSetValue type,
            string sourceData,
            string comments,
            out Guid? genogramVersionId,
            out ProblemDetails result)
        {
            genogramVersionId = null;
            result = null;

            executionContext.MessageName = messageName; // The name of the custom api.

            // Set the APIs input parameters.
            string encodedPictureImage = GenogramVersionApi.EncodeToBase64(pictureImage); // Encode the image as base 64. This will increase the size by about 30%.
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_contactId] = personGuid;
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_personId] = personRefId;
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_imageData] = encodedPictureImage;
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_type] = type;
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_sourceData] = sourceData;
            executionContext.InputParameters[GenogramVersionApi.CreateGenogramVersionApi_RequestParameterName_comments] = comments;

            plugin.Execute(serviceProvider); // Invoke the plugin step. 

            // Get the outputs.
            executionContext.OutputParameters.TryGetValue(GenogramVersionApi.CreateGenogramVersionApi_ResponseParameterName_result, out string resultStr);
            processService.Trace($"Response parameter:{Environment.NewLine}{resultStr}");

            // if (!string.IsNullOrWhiteSpace(resultStr)) result = plugin.ConvertResponseJsonToDto<ProblemDetails>(resultStr);

            return (result?.Status == responseStatusOK);
        }
    }
}