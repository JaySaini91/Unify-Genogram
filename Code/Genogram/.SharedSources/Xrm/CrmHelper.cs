using System;
using System.Configuration;
using System.IO;
using System.Linq;
using System.Net;
using Microsoft.Xrm.Client.Services;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Tooling.Connector;

namespace CSYW.Unify.Common.Framework
{
    public static class CrmHelper
    {
        public static IOrganizationService GetOrgService()
        {
            return GetOrgService("OrganizationName");
        }

        public static IOrganizationService GetOrgService(string orgNameKey)
        {
            var organizationName = System.Configuration.ConfigurationManager.AppSettings["OrganizationName"];
            var crmUrlTemplate = ConfigurationManager.AppSettings["CRM.Url"];

            if (string.IsNullOrWhiteSpace(organizationName))
            {
                throw new Exception("Organization name is configured in appsettings.json.");
            }
            if (string.IsNullOrWhiteSpace(crmUrlTemplate))
            {
                throw new Exception("CRM URL template is configured in appsettings.json.");
            }

            var crmUrl = crmUrlTemplate.Replace("{OrganizationName}", organizationName);
            if (string.IsNullOrWhiteSpace(crmUrl))
            {
                Console.Error.WriteLine("CRM.Url is not configured properly. This process is terminated.");
                return null;
            }

            var urlElements = crmUrl.Split(new[] { ';' }, StringSplitOptions.RemoveEmptyEntries).Select(e => e.Trim()).ToArray();
            var username = string.Empty;
            var password = string.Empty;

            foreach (var urlElement in urlElements)
            {
                var elements = urlElement.Split(new[] { '=' }, StringSplitOptions.RemoveEmptyEntries).Select(e => e.Trim()).ToArray();
                if (elements.Length != 2)
                {
                    Console.Error.WriteLine("Invalid value for 'CRM.Url' in configuration. This process is terminated.");
                    return null;
                }

                if (elements[0].Equals("Username", StringComparison.OrdinalIgnoreCase))
                {
                    username = elements[1];
                }

                if (elements[0].Equals("Password", StringComparison.OrdinalIgnoreCase))
                {
                    password = elements[1];
                }
            }

            string[] usernamePassword = null;
            if (username == "{0}" || password == "{1}")
            { 
                usernamePassword = GetPasswordFromFile();
            }

            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            var crmConnection = GetCrmConnection(crmUrl, usernamePassword);
            if (crmConnection == null)
            {
                // Console..Error.WriteLine("Cannot establish connection to CRM.");
                throw new Exception("Cannot establish connection to CRM: Check your stored CRM password");
            }

            var service = new OrganizationService(crmConnection);
            return service;
        }

        private static CrmServiceClient GetCrmConnection(string crmUrl, string[] usernamePassword)
        {
            try
            {
                var url = crmUrl;
                if (usernamePassword != null)
                {
                    url = string.Format(url, usernamePassword[0], usernamePassword[1]);
                }

                var conn = new CrmServiceClient(url);
                if (!conn.IsReady) //Connection failed.
                {
                    Console.Error.WriteLine($"CRM connection failed: ");
                    Console.Error.WriteLine($"CrmConnectOrgUriActual = {conn.CrmConnectOrgUriActual}");
                    Console.Error.WriteLine($"OAuthUserId = {conn.OAuthUserId}");
                    Console.Error.WriteLine($"LastCrmException.Message = {conn.LastCrmException?.Message}");
                    Console.Error.WriteLine($"LastCrmException.StackTrace = {conn.LastCrmException?.StackTrace}");
                    Console.Error.WriteLine($"LastCrmException.InnerException = {conn.LastCrmException?.InnerException}");
                    Console.Error.WriteLine($"LastCrmError = {conn.LastCrmError}");
                    return null;
                }

                return conn; // Connection successful.
            }
            catch (Exception e)
            {
                Console.Error.WriteLine("GetCrmConnection: Error: " + e);
                return null;
            }
        }

        private static string[] GetPasswordFromFile()
        {
            var pwdFile = ConfigurationManager.AppSettings["PasswordFile"];
            if (!string.IsNullOrWhiteSpace(pwdFile))
            {
                if (File.Exists(pwdFile))
                {
                    var fileContent = File.ReadAllText(pwdFile);
                    var elements = fileContent.Split(new[] {':'}, StringSplitOptions.RemoveEmptyEntries);
                    if (elements.Length != 2)
                    {
                        throw new Exception($"File is not found or not valid: {pwdFile}");
                    }

                    return elements;
                }
            }

            throw new Exception($"File is not found or not valid: {pwdFile}");
        }
    }
}
