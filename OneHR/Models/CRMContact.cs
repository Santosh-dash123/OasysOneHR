using System.ComponentModel.DataAnnotations;
namespace OneHR.Models
{
    public class CRMContact
    {
        [Key]
        public int? Id { get; set; }
        public string? ContactImage { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? JobTitle { get; set; }
        public int? CompanyId { get; set; }
        public string? CompanyName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public decimal? Ratings { get; set; }
        public int? IndustryId { get; set; }
        public string? IndustryName { get; set; }
        public int? CurrencyId { get; set; }
        public string? CurrencyName { get; set; }
        public int? LanguageId { get; set; }
        public string? LanguageName { get; set; }
        public string? Address { get; set; }
        public int? CountryId { get; set; }
        public string? CountryName { get; set; }
        public int? StateId { get; set; }
        public string? StateName { get; set; }
        public int? CityId { get; set; }
        public string? CityName { get; set; }
        public string? Zipcode { get; set; }
        public string? Facebook { get; set; }
        public string? Twitter { get; set; }
        public string? LinkedIn { get; set; }
        public string? Whatsapp { get; set; }
        public string? Instagram { get; set; }
        public bool? Visibility { get; set; }
        public DateTime? CreatedDate { get; set; }
        public bool? Status { get; set; }
        public bool? IsActive { get; set; }
        public string? Action { get; set; }
    }
}
