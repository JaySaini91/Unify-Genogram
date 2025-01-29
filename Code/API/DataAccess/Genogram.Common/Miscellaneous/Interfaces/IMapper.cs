using Genogram.Common.Models;


namespace Genogram.Common.Miscellaneous.Interfaces
{
    public interface IMapper
    {
        public PersonV GetPersonObj(Dictionary<string, object> result, Dictionary<string, object> _properties);
    }
}
