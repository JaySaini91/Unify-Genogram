using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Genogram.Common.Miscellaneous.Validations
{


    [AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
    public class ValueInDictionaryAttribute : ValidationAttribute
    {
        private readonly Dictionary<string, string> _dictionary;

        public ValueInDictionaryAttribute(Dictionary<string, string> dictionary)
        {
            _dictionary = dictionary ?? throw new ArgumentNullException(nameof(dictionary));
        }

        protected override ValidationResult IsValid(object value, ValidationContext validationContext)
        {
            if (value != null && _dictionary.ContainsKey(value.ToString()))
            {
                return ValidationResult.Success;
            }

            return new ValidationResult(ErrorMessage ?? $"{value} is not a valid value.");
        }
    }

}
