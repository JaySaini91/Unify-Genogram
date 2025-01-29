using Newtonsoft.Json.Linq;
using Newtonsoft.Json;
using System.Numerics;

namespace Genogram.Common.Miscellaneous
{
    public class ArrayToSingleStringConverter : JsonConverter
    {
        public override bool CanConvert(Type objectType)
        {
            return objectType == typeof(string);
        }

        public override object ReadJson(JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
        {
            JToken token = JToken.Load(reader);
            object response;
            
            long outInt;
            decimal outDecimal;
            bool outBool;
            DateTime outDate;


            switch (token.Type)
            {
                case JTokenType.Array:
                    {
                       
                        var jobject = JObject.Parse(token[0].ToString());

                        if (Int64.TryParse((string?)jobject.GetValue("value"), out outInt))
                        {
                            return outInt;

                        }
                        else if (decimal.TryParse((string?)jobject.GetValue("value"), out outDecimal))
                        {
                            return outDecimal;
                        }
                        else if (bool.TryParse((string?)jobject.GetValue("value"), out outBool))
                        {
                            return outBool;
                        }
                       
                        else
                        {

                            return (string?)jobject.GetValue("value");
                        }

                    }

                case JTokenType.String:

                    response = (string)token;
                    break;

                case JTokenType.Boolean:
                    response = (bool)token;
                    break;
                case JTokenType.Integer:
                    response = (Int64)token;
                    break;
                case JTokenType.Date:
                    response = (DateTime)token;
                    break;
                case JTokenType.Float:
                    response = (float)token;
                    break;
                case JTokenType.Guid:
                    response = (Guid)token;
                    break;
                case JTokenType.Object:
                    response = (object)token;
                    break;
                
                case JTokenType.Null:
                    response= null;
                    break;
                default:
                    throw new JsonException("Unexpected token type: " + token.Type);
                    
            }
            
            if (objectType.Equals(typeof(Guid))){
                response = (Guid)token;
            }
            return response;
        }

        public override bool CanWrite => false;

        public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
        {
            throw new NotImplementedException();
        }
    }

}
