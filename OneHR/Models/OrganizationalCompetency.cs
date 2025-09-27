using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class OrganizationalCompetency
    {
        [Key]
        public int ID { get; set; } 
        public string? OrgIndicator { get; set; }  
        public string? ExpectedValue { get; set; } 
        public string? SetValue { get; set; } 
        public bool IsActive { get; set; } = true; 
        public int? ModifiedBy { get; set; } 
        public DateTime? ModifiedOn { get; set; }
    }
}
