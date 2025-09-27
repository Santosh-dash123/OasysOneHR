using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class Tickets
    {
        [Key]
        public int ID { get; set; }

        public string? Tickets_id { get; set; }  // Custom ticket code like TIC-001

        public string? Title { get; set; }

        public int? EventCategory { get; set; }
        
        public string? CategoryName { get; set; }

        public string? Subject { get; set; }

        public string? AssignTo { get; set; }  //store email

        [NotMapped]
        public string? AssignToName { get; set; }


        public string? TicketDescription { get; set; }

        public string? Priority { get; set; } // High, Medium, Low

        public string? Status { get; set; }   // Active, Closed, Inprogress, etc.

        public string? CompanyCode { get; set; } // Added field

        public bool IsActive { get; set; } = true;

        public int? CreatedBy { get; set; }

        public DateTime? CreatedOn { get; set; } = DateTime.Now;

        public int? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }

        public string? Action { get; set; }   // For insert/update/delete tracking

        public int? UserID { get; set; }
        [NotMapped]
        public string? Name { get; set; }

        public List<TicketReply> Replies { get; set; } = new List<TicketReply>();

       
    }

}
