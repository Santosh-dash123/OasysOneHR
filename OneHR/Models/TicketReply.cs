using System;
using System.ComponentModel.DataAnnotations;

namespace OneHR.Models
{
    public class TicketReply
    {
        [Key]
        public int Id { get; set; }    
        public int TicketId { get; set; }    
        public string Message { get; set; }    
        public string RepliedBy { get; set; }    
        public DateTime RepliedOn { get; set; } = DateTime.Now;   
        public bool IsActive { get; set; } = true;
        

    }
}
