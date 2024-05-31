using DataAccess.Models;

namespace DataAccess.Miscellaneous.Interfaces
{
    public interface IMapper
    {
        public PersonV GetPersonObj(Dictionary<string, object> result, Dictionary<string, object> _properties);
    }
}
