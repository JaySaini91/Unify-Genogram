namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    using System;
    using Microsoft.Xrm.Sdk;

    public class FakeOrganizationServiceFactory : IOrganizationServiceFactory
    {
        public IOrganizationService OrganizationService { get; set; }
        public IOrganizationService CreateOrganizationService(Guid? userId)
        {
            return this.OrganizationService;
        }
    }
}
