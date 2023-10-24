using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Activities;
using Microsoft.Xrm.Sdk.Workflow;
using CSYW.Unify.Common.Framework.Xrm;

namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    public class FakeWorkflowRuntimeContext : WorkflowRuntimeContext
    {
        public Entity FakePrimaryEntity { get; set; }

        public FakeWorkflowRuntimeContext(IOrganizationServiceFactory serviceFactory, ITracingService tracingService, CodeActivityContext activityContext, Guid? userId)
            : base(serviceFactory, tracingService, activityContext, null, userId)
        {
        }

        public FakeWorkflowRuntimeContext(IOrganizationServiceFactory serviceFactory, ITracingService tracingService, CodeActivityContext activityContext, IWorkflowContext workflowContext, Guid? userId)
            : base(serviceFactory, tracingService, activityContext, workflowContext, userId)
        {
        }

        public override T GetPrimaryEntity<T>(ColumnSet columnSet)
        {
            return this.FakePrimaryEntity?.ToEntity<T>();
        }

        public override Entity GetEmptyPrimaryEntity()
        {
            return this.FakePrimaryEntity; ;
        }
    }
}
