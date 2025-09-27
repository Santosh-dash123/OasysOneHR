using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class Assets
    {
        [Key]
        public int ID { get; set; }
        public int? BrandId { get; set; }

        [NotMapped]
        public string? BrandName { get; set; }

        public string? CategoryName { get; set; }

        public string? Status { get; set; }

        public bool IsActive { get; set; } = true;

        public int? CreatedBy { get; set; }

        public DateTime? CreatedOn { get; set; } = DateTime.Now;

        public int? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
        [NotMapped]
        public string? Action  { get; set; }
    }
}
