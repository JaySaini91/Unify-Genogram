using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    [TestClass]
    public abstract class PluginTestBase
    {
        protected const string EntityUrlPattern = "http://{0}.crm6.dynamics.com/main.aspx?etn={1}&pagetype=entityrecord&id=%7{2}%7D";

        protected FakePluginServiceProvider FakeServiceProvider { get; set; }
        protected IOrganizationService OrgService { get; set; }

        protected virtual void AdditionalSetup(FakePluginExecutionContext fakeExecutionContext)
        {
            /** For example, 
                fakeExecutionContext.InitiatingUserId = new Guid("1b145b0e-602a-ed11-9db1-00224811d99e");
                fakeExecutionContext.UserId = new Guid("1b145b0e-602a-ed11-9db1-00224811d99e");
            */
        }

        protected virtual void AdditionalCleanUp()
        {
        }

        [TestInitialize]
        public void DoSetup()
        {
            var orgService = CrmHelper.GetOrgService();
            this.OrgService = orgService;
            this.FakeServiceProvider = new FakePluginServiceProvider(orgService);
            var fakeExecutionContext = this.FakeServiceProvider.PluginExecutionContext;
            this.FakeServiceProvider.PluginExecutionContext = fakeExecutionContext;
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
