using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models.Company
{
    public class Company
    {
        public class AddCompany
        {
            [Key]
            public int Id { get; set; }
            public string? CompanyCode { get; set; }
            public string? Name { get; set; }
            public string? Email { get; set; }
            public string? AccountURL { get; set; }
            public string? Website { get; set; }
            public string? PhoneNumber { get; set; }
            public string? Password { get; set; }
            public string? Address { get; set; }
            public int PlanTypeId { get; set; }
            public int CurrencyId { get; set; }
            public string? Language { get; set; }
            [NotMapped]
            public object? CompanyProfileImagePath { get; set; }
            public DateTime? ExpiryDate { get; set; }
            public string? CreatedBy { get; set; }
            public bool IsActive { get; set; }

        }

                
    }
}
