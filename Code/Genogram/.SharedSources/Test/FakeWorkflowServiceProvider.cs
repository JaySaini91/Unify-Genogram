namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    using System;
    using Microsoft.Xrm.Sdk;
    using CSYW.Unify.Common.Framework;
    using CSYW.Unify.Common.Framework.Xrm;

    public class FakeWorkflowServiceProvider : IServiceProvider
    {
        public FakeWorkflowServiceProvider()
        {
            this.WorkflowContext = new FakeWorkflowContext();
            this.TracingService = new FakeTracingService();
        }

        public FakeWorkflowServiceProvider(IOrganizationService organizationService)
        {
            this.WorkflowContext = new FakeWorkflowContext();
            this.TracingService = new FakeTracingService();
            this.OrganizationServiceFactory = new FakeOrganizationServiceFactory();
            this.OrganizationServiceFactory.OrganizationService = organizationService;
        }

        public WorkflowProcessService GetWorkflowProcessServie(Guid? userId = null)
        {
            var context = this.GetWorkflowRuntimeContext(userId);
            context.OrganizationService = this.OrganizationServiceFactory.OrganizationService;
            return new WorkflowProcessService(context);
        }

        public WorkflowRuntimeContext GetWorkflowRuntimeContext(Guid? userId = null)
        {
            var context = new FakeWorkflowRuntimeContext(this.OrganizationServiceFactory, this.TracingService, null, this.WorkflowContext, userId ?? this.WorkflowContext.InitiatingUserId);
            context.OrganizationService = this.OrganizationServiceFactory.OrganizationService;
            return context;
        }

        public FakeWorkflowContext WorkflowContext { get; set; }
        public FakeOrganizationServiceFactory OrganizationServiceFactory { get; set; }
        public FakeTracingService TracingService { get; set; }

        public object GetService(Type serviceType)
        {
            if (serviceType == typeof(IPluginExecutionContext))
            {
                return this.WorkflowContext;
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
