using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class TechnicalCompetency
    {
        [Key]
        public int ID { get; set; } 
        public string? Indicator { get; set; }    
        public string? ExpectedValue { get; set; }  
        public string? SetValue { get; set; }   
        public bool IsActive { get; set; } = true; 
        public int? CreatedBy { get; set; } 
        public DateTime? CreatedOn { get; set; } = DateTime.Now; 
        public int? ModifiedBy { get; set; } 
        public DateTime? ModifiedOn { get; set; } 
    }
}
