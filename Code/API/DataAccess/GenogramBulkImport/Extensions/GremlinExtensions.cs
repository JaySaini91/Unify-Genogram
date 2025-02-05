using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using Genogram.Common.Helpers;
using Genogram.Common.Models;


using Microsoft.Azure.CosmosDB.BulkExecutor.Graph.Element;

namespace GenogramBulkImport.Extensions
{
    public static class GremlinExtensions
    {

        public static GremlinVertex ToGremlinVertex(this IEntity entity)
             
        {
            var vertexLabel = entity.GetType().Name;
            var gremlinVertex = new GremlinVertex(entity.ID.ToString(), vertexLabel);

            var properties = entity.GetType().GetProperties()
                .Where(prop => Attribute.IsDefined(prop, typeof(GremlinPropertyAttribute)));

            foreach (var property in properties)
            {
                var attribute = property.GetCustomAttribute<GremlinPropertyAttribute>();
                if (attribute != null)
                {
                    var value = property.GetValue(entity);
            

                    if (value != null)
                    {
                        if (value.GetType().Name == "String[]")
                        {
                            string[] val = (string[])value;
                            if (val[0]!=null)
                            {
                                gremlinVertex.AddProperty(attribute.PropertyName, val);
                            }
                        }
                        else
                        {
                            gremlinVertex.AddProperty(attribute.PropertyName, value);
                        }
                    }
                }
            }

            return gremlinVertex;
        }

        public static GremlinEdge ToGremlinEdge(this IEntity entity,string invLabel,string outVLabel)
           
        {
            var edgeLabel = entity.GetType().Name;
            var edge = (Edge)entity;
            var gremlinEdge = new GremlinEdge(entity.ID.ToString()
                                                ,edgeLabel
                                                ,edge.ToId.ToString()
                                                ,edge.FromId.ToString()
                                                ,invLabel
                                                ,outVLabel
                                                ,edge.ToId
                                                ,edge.FromId);
            

            var properties = entity.GetType().GetProperties()
                .Where(prop => Attribute.IsDefined(prop, typeof(GremlinPropertyAttribute)));

            foreach (var property in properties)
            {
                var attribute = property.GetCustomAttribute<GremlinPropertyAttribute>();
                if (attribute != null)
                {
                    var value = property.GetValue(entity);
                    if (value != null)
                    {
                        gremlinEdge.AddProperty(attribute.PropertyName, value);
                    }
                }
            }

            return gremlinEdge;
        }

    }
}


