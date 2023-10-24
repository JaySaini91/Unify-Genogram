namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    using System;
    using Microsoft.Xrm.Sdk;
    using CSYW.Unify.Common.Framework.Xrm;

    public class FakePluginServiceProvider : IServiceProvider
    {
        public FakePluginServiceProvider()
        {
            this.PluginExecutionContext = new FakePluginExecutionContext();
            this.TracingService = new FakeTracingService();
        }

        public FakePluginServiceProvider(IOrganizationService organizationService)
        {
            this.PluginExecutionContext = new FakePluginExecutionContext();
            this.TracingService = new FakeTracingService();
            this.OrganizationServiceFactory = new FakeOrganizationServiceFactory();
            this.OrganizationServiceFactory.OrganizationService = organizationService;
        }

        public PluginProcessService GetPluginProcessService(Guid? userId)
        {
            var context = this.GetPluginRuntimeContext(userId);
            context.OrganizationService = this.OrganizationServiceFactory.OrganizationService;
            return new PluginProcessService(context);
        }

        public PluginRuntimeContext GetPluginRuntimeContext(Guid? userId)
        {
            var context = new PluginRuntimeContext(this.OrganizationServiceFactory, this.TracingService, this.PluginExecutionContext, userId);
            context.OrganizationService = this.OrganizationServiceFactory.OrganizationService;
            return context;
        }

        public FakePluginExecutionContext PluginExecutionContext { get; set; }
        public FakeOrganizationServiceFactory OrganizationServiceFactory { get; set; }
        public FakeTracingService TracingService { get; set; }

        public object GetService(Type serviceType)
        {
            if (serviceType == typeof(IPluginExecutionContext))
            {
                return this.PluginExecutionContext;
            }
            else if (serviceType == typeof(ITracingService))
            {
                return this.TracingService;
            }
            else if (serviceType == typeof(IOrganizationServiceFactory))
            {
                return this.OrganizationServiceFactory;
            }

            return null;
        }
    }
}
