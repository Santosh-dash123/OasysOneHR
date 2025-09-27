using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class UserTbl
    {
        [Key ]
        public int Id { get; set; }

        public string? FirstName { get; set; }

        public string? LastName { get; set; }

        public string? Username { get; set; }

        public string? Email { get; set; }

        public string? UserProfile { get; set; }
        public string? Password { get; set; }

        public string? PhoneNo { get; set; }

        public int RoleId { get; set; }


        public bool IsActive { get; set; }

        public string? CreatedBy { get; set; }

        public DateTime CreatedDate { get; set; }

        public string? ModifiedBy { get; set; }

        public DateTime? ModifiedDate { get; set; }

        [NotMapped]
        public List<IFormFile> Files { get; set; }
    }
}
