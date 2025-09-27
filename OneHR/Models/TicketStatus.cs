using System.ComponentModel.DataAnnotations;

namespace OneHR.Models
{
    public class TicketStatus
    {
        [Key]
        public int Id { get; set; }   // Primary Key

        public string? TStatusName { get; set; }   // e.g., Open, In Progress, Closed

        public bool IsActive { get; set; } = true;  // Active/Inactive

        public int? CreatedBy { get; set; }

        public DateTime? CreatedOn { get; set; } = DateTime.Now;

        public int? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
    }

}
