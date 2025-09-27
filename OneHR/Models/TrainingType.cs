using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class TrainingType
    {
        [Key]
        public int ID { get; set; }   
        public string? TrainingTypeName { get; set; }          
        public string? TDescription { get; set; }   
        public string? Status { get; set; }    
        public bool IsActive { get; set; } = true;   
        public int? CreatedBy { get; set; }       
        public DateTime? CreatedOn { get; set; } = DateTime.Now; 
        public int? ModifiedBy { get; set; }            
        public DateTime? ModifiedOn { get; set; } 
        [NotMapped]
        public string? Action { get; set; } 
       // public string? CompanyCode { get; set; }
    }
}
