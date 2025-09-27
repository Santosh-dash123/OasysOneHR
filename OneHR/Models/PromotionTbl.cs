using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class PromotionTbl
    {
        public int Id { get; set; }

        public string? CompanyCode { get; set; }

        public int? EmployeeId { get; set; }

        public int? DepartmentId { get; set; }

        public int? DesignationFromId { get; set; }

        public int? DesignationToId { get; set; }

        public DateTime? PromotionDate { get; set; }

        public DateTime CreatedOn { get; set; } = DateTime.Now;

        public DateTime? ModifiedOn { get; set; }

        public bool IsActive { get; set; } = true;

        [NotMapped]
        public string? EmployeeName { get; set; }
        [NotMapped]
        public string? DepartmentName { get; set; }
        [NotMapped]
        public string? FromDesignation { get; set; }
        [NotMapped]
        public string? ToDesignation { get; set; }
        public string? Action { get; set; }
    }

}
