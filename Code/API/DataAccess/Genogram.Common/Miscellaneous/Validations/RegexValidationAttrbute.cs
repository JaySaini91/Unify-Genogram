using System;
using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace Genogram.Common.Miscellaneous.Validations
{



    [AttributeUsage(AttributeTargets.All, AllowMultiple = false)]
    public class RegexValidationAttribute : ValidationAttribute
    {
        private readonly string pattern;

        public RegexValidationAttribute(string pattern)
        {
            this.pattern = pattern;
        }

        protected override ValidationResult IsValid(object value, ValidationContext validationContext)
        {
            if (value != null)
            {
                string stringValue = value.ToString();

                if (!Regex.IsMatch(stringValue, pattern))
                {
                    return new ValidationResult(ErrorMessage);
                }
            }

            return ValidationResult.Success;
        }
    }

}
