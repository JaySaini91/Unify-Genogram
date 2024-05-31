using DataAccess.Controllers.Vertex;
using DataAccess.Models;
using DataAccess.Miscellaneous.Interfaces;


namespace DataAccess.Miscellaneous
{
    public class Mapper :IMapper
        
    {

        public PersonV GetPersonObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
        {

            PersonV _person = new PersonV();
            Int64 _age = 0;
            Guid _id;




            Guid.TryParse(result.Where(x => x.Key.Equals("id")).Select(selector: x => x.Value).ToList().First().ToString(), out _id);
            _person.ID = _id;

            _person.Name = (string)GetPersonPropertyValue(_properties, "Name");
            Int64.TryParse(GetPersonPropertyValue(_properties, "Age").ToString(), out _age);
            _person.Age = _age;

            _person.CulturalStatus = (string?)GetPersonPropertyValue(_properties, "CulturalStatus");

            _person.Gender = (string?)GetPersonPropertyValue(_properties, "Gender");

            _person.PrimaryAddress = (string?)GetPersonPropertyValue(_properties, "PrimaryAddress");

            _person.Ethnicities = (string[]?)GetPersonPropertyValue(_properties, "Ethnicities");

            _person.PersonID = (string)GetPersonPropertyValue(_properties, "PersonID");
            
                



            return _person;
        }


        private object? GetPersonPropertyValue(Dictionary<string, object> _properties, string PropertyName)
        {
            object _dic = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
            if (_dic != null)
            {
                return ((Dictionary<string, object>)(_dic as IEnumerable<object>).Last()).GetValueOrDefault("value");
            }
            else { return null; }

        }
    }
}
