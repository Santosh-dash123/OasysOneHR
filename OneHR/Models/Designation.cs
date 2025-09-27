using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class Designation
    {
        [Key]
        public int Id { get; set; }
        public string? DesignationName { get; set; }
        public int? DepartmentId { get; set; }
        public int? GradeId { get; set; }
        public int? StatusId { get; set; } 
        public DateTime? CreatedOn { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public string? ModifiedBy { get; set; }
        public bool? IsActive { get; set; }
        public string? Action { get; set; }

        [NotMapped]
        public string? GradeType { get; set; }

        [NotMapped]
        public string? DepartmentName { get; set; }
        
        [NotMapped]
        public string? StatusName { get; set; }
   

    }
}
