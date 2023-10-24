using Microsoft.VisualStudio.TestTools.UnitTesting;
using Microsoft.Xrm.Sdk;
using System;
using System.Configuration;

namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    [TestClass]
    public abstract class WorkflowTestBase
    {
        protected static string EntityUrlPattern = "http://{0}.crm6.dynamics.com/main.aspx?etn={1}&pagetype=entityrecord&id=%7{2}%7D";
        protected FakeWorkflowServiceProvider FakeServiceProvider { get; set; }
        protected static string TestDataDir = ConfigurationManager.AppSettings["TestDataDir"];
        protected static string OrganizationName = ConfigurationManager.AppSettings["OrganizationName"];
        protected IOrganizationService OrgService;

        protected virtual void AdditionalSetup(FakeWorkflowContext fakeExecutionContext)
        {
            fakeExecutionContext.InitiatingUserId = new Guid("1b145b0e-602a-ed11-9db1-00224811d99e");
            fakeExecutionContext.UserId = new Guid("1b145b0e-602a-ed11-9db1-00224811d99e");
        }

        protected virtual void AdditionalCleanUp()
        {
        }

        [TestInitialize]
        public void DoSetup()
        {
            this.OrgService = CrmHelper.GetOrgService();
            var fakeServiceProvider = new FakeWorkflowServiceProvider(OrgService);
            var tracingService = new FakeTracingService();
            fakeServiceProvider.TracingService = tracingService;

            var fakeExecutionContext = fakeServiceProvider.WorkflowContext;
            fakeExecutionContext.OrganizationName = ConfigurationManager.AppSettings["OrganizationName"];
            fakeServiceProvider.WorkflowContext = fakeExecutionContext;
            FakeServiceProvider = fakeServiceProvider;
            this.AdditionalSetup(fakeExecutionContext);
        }

        [TestCleanup]
        public void DoCleanUp()
        {
            this.FakeServiceProvider = null;
            this.AdditionalCleanUp();
        }
    }
}
