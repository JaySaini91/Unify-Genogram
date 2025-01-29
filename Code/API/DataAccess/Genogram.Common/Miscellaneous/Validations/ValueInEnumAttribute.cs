using System;
using System.ComponentModel.DataAnnotations;

namespace Genogram.Common.Miscellaneous.Validations
{


    [AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
    public class ValueInEnumAttribute : ValidationAttribute
    {
        private readonly Type _enumType;

        public ValueInEnumAttribute(Type enumType)
        {
            if (!enumType.IsEnum)
            {
                throw new ArgumentException($"{enumType} is not an enum type.");
            }
            _enumType = enumType;
        }

        protected override ValidationResult IsValid(object value, ValidationContext validationContext)
        {
            if (Enum.IsDefined(_enumType, value))
            {
                return ValidationResult.Success;
            }

            return new ValidationResult(ErrorMessage ?? $"{value} is not a valid enum value.");
        }
    }

}
