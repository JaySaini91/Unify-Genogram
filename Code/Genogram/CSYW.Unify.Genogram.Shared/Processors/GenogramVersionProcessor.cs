using CSYW.Unify.Common.Framework.Xrm;
using CSYW.Unify.Common.Framework.Xrm.Processor;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using CSYW.Unify.Genogram.Entities;
using System.Globalization;

namespace CSYW.Unify.Genogram.Shared.Processors
{
    /// <summary>
    /// Business logic class for GenogramVersion (hs_genogramversion).
    /// </summary>
    public class GenogramVersionProcessor<T> : AbstractProcessor<T> where T : RuntimeContext
    {
        /// <summary>
        /// Initializes a new instance of the <see cref="GenogramVersionProcessor{T}"/> class.
        /// </summary>
        /// <param name="runtimeContext">D365 runtime context.</param>
        public GenogramVersionProcessor(T runtimeContext)
            : base(runtimeContext)
        {
        }

        /// <summary>
        /// Create a Genogram Version (hs_genogramversion) record with specified details.
        /// </summary>
        /// <param name="personGuid">Person's guid</param>
        /// <param name="personRefId">Person's reference id</param>
        /// <param name="diagramType">Type of diagram, e.g. Genogram or Ecomap</param>
        /// <param name="pictureImage">Picture image</param>
        /// <param name="sourceData">Source data as json</param>
        /// <param name="comments">User entered comments</param>
        /// <summary>
        /// <returns>Id of the new Genogram Version record</returns>
        public Guid? CreateGenogramVersion(
            Guid? personGuid,
            string personRefId,
            hs_genogramversion_hs_type diagramType,
            byte[] pictureImage,
            string sourceData,
            string comments)
        {
            const string funcName = nameof(CreateGenogramVersion);

            // Logging.
            this.Trace($"{funcName}: personRefId = {personRefId}, personGuid = {personGuid}, " +
                $", sourceData = {sourceData}, comments = {comments}" +
                $", pictureImage chars = {pictureImage?.Length ?? 0}");

            // Sanitise the inputs.
            if (personGuid == Guid.Empty) personGuid = null;
            if (string.IsNullOrWhiteSpace(personRefId)) personRefId = null;
            if (string.IsNullOrWhiteSpace(comments)) comments = null;
            if (string.IsNullOrWhiteSpace(sourceData)) sourceData = null;

            // Get the person's details.
            EntityReference personEntRef = null;
            string actualPersonRefId = null;
            if (personGuid == null) // If guid not specified then look up by person reference id. 
            {
                if (personRefId == null)
                {
                    this.Trace($"{funcName}: Skipping because both personGuid and personRefId have not been specified");
                    return null;
                }

                if (!GetPerson(personRefId, out personEntRef, out actualPersonRefId))
                {
                    this.Trace($"{funcName}: Skipping because cannot find a person with reference id {personRefId}");
                    return null;
                }
            }
            else
            {
                if (!GetPerson((Guid)personGuid, out personEntRef, out actualPersonRefId))
                {
                    this.Trace($"{funcName}: Skipping because cannot find a person with guid {personGuid}");
                    return null;
                }
            }

            this.Trace($"{funcName}: Person is {actualPersonRefId} {personEntRef.Id} ({personEntRef.Name})");

            // Find the person's latest active Genogram Version record. 
            // If found then set the latestVersion (hs_version) of the new record to be an increment of the latest record.
            this.Trace($"{funcName}: Searching for the person's latest active Genogram Version record");
            int newVersion = 1;
            if (!GetLatestGenogramVersion(personEntRef.Id, out EntityReference latestGenogramVersionEntRef, out int? latestVersion))
            {
                this.Trace($"{funcName}: Person has no Genogram Version records. Version will default to 1");
            }
            else
            {
                this.Trace($"{funcName}: Found Genogram Version record {latestGenogramVersionEntRef.Id} ({latestGenogramVersionEntRef.Name}) with version {latestVersion}");
                if (latestVersion != null) newVersion = (int)latestVersion + 1;
            }

            var currentLocalTime = DateTime.Now.AddHours(10); // The current date/time in Brisbane. TO DO: Find the utility method which does something similar.
            var newName = (actualPersonRefId?.Trim() ?? "") + "_" + GetSortableDateTimeString(currentLocalTime) + "_" + newVersion.ToString("000");

            // Create the Genogram Version record.
            this.Trace($"{funcName}: Creating Genogram Version record: " +
                $"hs_person = {personEntRef.Id}, hs_name = {newName}, version = {newVersion}, hs_type = {diagramType}, " + 
                $"hs_picture size = {pictureImage?.Length ?? 0}, hs_sourcedata size = {sourceData?.Length ?? 0}, " +
                $"hs_comments size = {comments?.Length ?? 0}");
            var genogramVersionEnt = new hs_genogramversion()
            {
                hs_person = personEntRef,
                hs_name = newName,
                hs_version = newVersion,
                hs_type = diagramType,
                hs_sourcedata = sourceData,
                hs_picture = pictureImage,
                hs_comments = comments,
                hs_sharepointurl = null // TO DO:
            };
            
            var newId = this.Create(genogramVersionEnt);
            return newId;
        }

        /// <summary>
        /// Converts the date/time to a sortable filename friendly string format, e.g. "0090615_134530". 
        /// The date/time is first converted local time (Brisbane time).
        /// </summary>
        /// <param name="dtm"></param>
        /// <returns></returns>
        protected string GetSortableDateTimeString(DateTime dtm)
        {
            var culture = new CultureInfo("en-AU"); // Australian locale.
            string formattedDate = dtm.ToString("s", culture); // e.g. 2009-06-15T13:45:30
            return formattedDate.Replace("T", "_").Replace("-", "").Replace(":", ""); // e.g. 20090615_134530
        }

        /// <summary>
        /// Get the person's latest active Genogram Version record.
        /// </summary>
        /// <param name="contactId">Person id (guid)</param>
        /// <param name="entRef">Id of the matching Genogram Version record</param>
        /// <param name="version">Version from the matching Genogram Version record</param>
        /// <returns>true iff a record was found</returns>
        protected bool GetLatestGenogramVersion(Guid contactId, out EntityReference entRef, out int? version)
        {
            const string funcName = nameof(GetLatestGenogramVersion);
            entRef = null;
            version = null;

            var criteria = new FilterExpression(LogicalOperator.And);

            // TOP 1 FROM: hs_genogramversion
            var query = new QueryExpression(hs_genogramversion.EntityLogicalName) { Distinct = true, TopCount = 1 };

            // SELECT: hs_genogramversionid, hs_name, hs_version
            query.ColumnSet.AddColumns(hs_genogramversion.PrimaryIdAttribute, hs_genogramversion.PrimaryNameAttribute, hs_genogramversion.Fields.hs_version);

            var idCriteria = new FilterExpression(LogicalOperator.Or);
            criteria.AddFilter(idCriteria);

            // WHERE: hs_person = contactId
             idCriteria.Conditions.Add(new ConditionExpression(hs_genogramversion.Fields.hs_person, ConditionOperator.Equal, contactId));

            // WHERE: status is Active.
            criteria.Conditions.Add(new ConditionExpression(hs_genogramversion.Fields.StateCode, ConditionOperator.Equal, (int)hs_genogramversionState.Active));

            query.Criteria = criteria;

            // ORDER BY: hs_versonnumber DESC
            query.AddOrder(hs_genogramversion.Fields.hs_version, OrderType.Descending);

            // Find the latest record.
            var resultSet = this.RetrieveMultiple(query);

            this.Trace($"{funcName}: Retrieved {resultSet?.Count ?? 0} {hs_genogramversion.EntityLogicalName} records");
            if (resultSet == null || resultSet.Count == 0) return false; // Skip if no results.

            // Return the fields. 
            var genogramVersionEnt = resultSet[0].ToEntity<hs_genogramversion>(); // There should only be one record in the result set at this point.
            entRef = genogramVersionEnt.ToEntityReference();
            entRef.Name = genogramVersionEnt.hs_name;
            version = genogramVersionEnt.hs_version;

            return true;
        }

        /// <summary>
        /// Get the person's record by guid.
        /// </summary>
        /// <param name="personId">Person's guid (contact.contactid)</param>
        /// <param name="entRef">OUT: Entity Reference of matching person record</param>
        /// <param name="personRefId">OUT: person reference from matching person record, e.g. 9302906U. Note: this might vary from personId parameter because D365 does case insenstive string matches.</param>
        /// <returns>True if record found</returns>
        protected bool GetPerson(Guid personId, out EntityReference entRef, out string personRefId)
        {
            const string funcName = nameof(GetPerson);
            entRef = null;
            personRefId = null;

            if (personId == Guid.Empty) return false;

            // FROM: contact
            var query = new QueryExpression(Contact.EntityLogicalName) { Distinct = true };

            // SELECT: contactid, fullname, hs_personid
            query.ColumnSet.AddColumns(Contact.PrimaryIdAttribute, Contact.PrimaryNameAttribute, Contact.Fields.hs_PersonID);

            var criteria = new FilterExpression(LogicalOperator.And);

            // WHERE: contactid = personId
            criteria.Conditions.Add(new ConditionExpression(Contact.PrimaryIdAttribute, ConditionOperator.Equal, personId));
            query.Criteria = criteria;

            // Find the record.
            var resultSet = this.RetrieveMultiple(query); // Using RetrieveMultiple instead of Retrieve to avoid an exceptions.

            this.Trace($"{funcName}: Retrieved {resultSet?.Count ?? 0} {Contact.EntityLogicalName} records");
            if (resultSet == null || resultSet.Count == 0) return false; // Skip if no results.
            var personEnt = resultSet[0].ToEntity<Contact>();

            // Return the person's deails.
            entRef = personEnt.ToEntityReference();
            entRef.Name = personEnt.FullName;
            personRefId = personEnt.hs_PersonID;

            return true;
        }

        /// <summary>
        /// Get the person's record by person reference id. 
        /// Handles data bad, i.e. duplicate active person records with the same person reference id.
        /// </summary>
        /// <param name="personRefId">e.g. 9302906U</param>
        /// <param name="entRef">OUT: Entity Reference of matching person record</param>
        /// <param name="actualPersonRefId">OUT: person reference from matching person record, e.g. 9302906U. Note: this might vary from personId parameter because D365 does case insenstive string matches.</param>
        /// <returns>True if record found</returns>
        protected bool GetPerson(string personRefId, out EntityReference entRef, out string actualPersonRefId)
        {
            const string funcName = nameof(GetPerson);
            entRef = null;
            actualPersonRefId = null;

            if (string.IsNullOrWhiteSpace(personRefId)) return false;

            // TOP 1 FROM: contact
            var query = new QueryExpression(Contact.EntityLogicalName) { Distinct = true, TopCount = 1 };

            // SELECT: contactid, fullname, hs_personid
            query.ColumnSet.AddColumns(Contact.PrimaryIdAttribute, Contact.PrimaryNameAttribute, Contact.Fields.hs_PersonID);

            var criteria = new FilterExpression(LogicalOperator.And);

            // WHERE: hs_personid = personRefId
            criteria.Conditions.Add(new ConditionExpression(Contact.Fields.hs_PersonID, ConditionOperator.Equal, personRefId));

            // WHERE: status is Active.
            criteria.Conditions.Add(new ConditionExpression(hs_genogramversion.Fields.StateCode, ConditionOperator.Equal, (int)hs_genogramversionState.Active));

            query.Criteria = criteria;

            // ORDER BY: modified DESC
            query.AddOrder(hs_genogramversion.Fields.ModifiedOn, OrderType.Descending);

            // Find the record.
            var resultSet = this.RetrieveMultiple(query);

            this.Trace($"{funcName}: Retrieved {resultSet?.Count ?? 0} {Contact.EntityLogicalName} records");
            if (resultSet == null || resultSet.Count == 0) return false; // Skip if no results.
            var personEnt = resultSet[0].ToEntity<Contact>();

            // Return the person's deails.
            entRef = personEnt.ToEntityReference();
            entRef.Name = personEnt.FullName; 
            actualPersonRefId = personEnt.hs_PersonID;

            return true;
        }
    }
}