using System.ComponentModel.DataAnnotations;

namespace OneHR.Models
{
    public class TicketCategory
    {
        [Key]
        public int Id { get; set; }
        public string? CategoryName { get; set; }
        public bool? IsActive { get; set; }
        public DateTime? CreatedOn { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public string? ModifiedBy { get; set; }

    }
}
