using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace OneHR.Models
{
    public class Policy
    {
        public int Id { get; set; }
        public string? PolicyName { get; set; }
        public DateTime? AppraisalDate { get; set; }
        public int? DepartmentId { get; set; }
        public string? Description { get; set; }
        public string? Image { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; }
        public string? ModifiedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public string? CompanyCode { get; set; }
        public bool? IsActive { get; set; }
    }
}
