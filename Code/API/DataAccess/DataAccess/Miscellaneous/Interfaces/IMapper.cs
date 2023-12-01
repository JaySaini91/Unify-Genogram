using DataAccess.Models;

namespace DataAccess.Miscellaneous.Interfaces
{
    public interface IMapper
    {
        public Person GetPersonObj(Dictionary<string, object> result, Dictionary<string, object> _properties);
    }
}
