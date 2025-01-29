using System.Collections.Generic;
using Microsoft.AspNetCore.JsonPatch.Operations;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.Swagger;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace Genogram.Common.Miscellaneous
{
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public class PermissionHeaderAttribute : Attribute
    {
    }
    public class PermissionHeaderParameter : IOperationFilter
    {
        public void Apply(OpenApiOperation operation, OperationFilterContext context)
        {
            var methodInfo = context.MethodInfo;
            var declaringType = context.MethodInfo.DeclaringType;

            if (methodInfo == null || declaringType == null)
            {
                return;
            }
            var hasCustomHeaderAttribute = declaringType.GetCustomAttributes(true).OfType<PermissionHeaderAttribute>().Any() ||
                                      methodInfo.GetCustomAttributes(true).OfType<PermissionHeaderAttribute>().Any();

            if (!hasCustomHeaderAttribute)
            {
                return;
            }
            if (operation.Parameters == null)
                operation.Parameters = new List<OpenApiParameter>();

            operation.Parameters.Add(new OpenApiParameter
            {
                Name = "UserID",
                In = ParameterLocation.Header,
                Schema = new OpenApiSchema { Type="String",Description ="UPN of the user calling."},
                Required = false
            });
            operation.Parameters.Add(new OpenApiParameter
            {
                Name = "PermissionMode",
                In = ParameterLocation.Header,
                Schema = new OpenApiSchema { Type="Int", Description = "Permission Mode 1 for read and 2 for all." },
                Required = false
            });
            //operation.Parameters.Add(new OpenApiParameter
            //{
            //    Name = "PartitionKey",
            //    In = ParameterLocation.Header,
            //    Schema = new OpenApiSchema { Type = "String", Description = "Permission at partition key level" },
            //    Required = false
            //});

        }
    }
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public class UserHeaderAttribute : Attribute
    {
    }
    public class UserHeaderParameter : IOperationFilter
    {
        public void Apply(OpenApiOperation operation, OperationFilterContext context)
        {
            var methodInfo = context.MethodInfo;
            var declaringType = context.MethodInfo.DeclaringType;

            if (methodInfo == null || declaringType == null)
            {
                return;
            }
            var hasCustomHeaderAttribute = declaringType.GetCustomAttributes(true).OfType<UserHeaderAttribute>().Any() ||
                                      methodInfo.GetCustomAttributes(true).OfType<UserHeaderAttribute>().Any();

            if (!hasCustomHeaderAttribute)
            {
                return;
            }
            if (operation.Parameters == null)
                operation.Parameters = new List<OpenApiParameter>();

            operation.Parameters.Add(new OpenApiParameter
            {
                Name = "UserID",
                In = ParameterLocation.Header,
                Schema = new OpenApiSchema { Type = "String", Description = "UPN of the user calling." },
                Required = false
            });
             

        }
    }
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public class DataHeaderAttribute : Attribute
    {
    }
    public class DataHeaderParameter : IOperationFilter
    {
        
        public void Apply(OpenApiOperation operation, OperationFilterContext context)
        {

            var methodInfo = context.MethodInfo;
            var declaringType = context.MethodInfo.DeclaringType;

            if (methodInfo == null || declaringType == null)
            {
                return;
            }
            var hasCustomHeaderAttribute = declaringType.GetCustomAttributes(true).OfType<DataHeaderAttribute>().Any() ||
                                      methodInfo.GetCustomAttributes(true).OfType<DataHeaderAttribute>().Any();

            if (!hasCustomHeaderAttribute)
            {
                return;
            }
            if (operation.Parameters == null)
                operation.Parameters = new List<OpenApiParameter>();

           
            operation.Parameters.Add(new OpenApiParameter
            {
                Name = "Token",
                In = ParameterLocation.Header,
                Schema = new OpenApiSchema { Type = "String", Description = "Token to read or write data and only applicable for data operations." },
                Required = false
            });
        }

    }
}
