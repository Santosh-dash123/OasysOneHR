using System.ComponentModel.DataAnnotations;

namespace OneHR.Models.Auth
{
    public class UserModel
    {
        [Key]
        public int? Id { get; set; }
        public string? CompanyCode { get; set; }
        public int? RoleMasterId { get; set; }
        public int? DepartmentId { get; set; }
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? Password { get; set; }
        public bool? IsRemember { get; set; }
        public DateTime? CreatedDate { get; set; }
        public bool? IsActive { get; set; }   
    }
}
