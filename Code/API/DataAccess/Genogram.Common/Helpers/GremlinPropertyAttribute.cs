using System;
namespace Genogram.Common.Helpers
{
    [AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
    public class GremlinPropertyAttribute : Attribute
    {
        public string PropertyName { get; }
        public GremlinPropertyAttribute(string propertyName)
        {
            PropertyName = propertyName;
        }
    }
}
