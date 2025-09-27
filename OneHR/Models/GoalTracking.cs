using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class GoalTracking
    {
        [Key]
        public int ID { get; set; }   

        public int? GoalTypeId { get; set; }   

        public string? Subject { get; set; }  

        public string? TargetAchievement { get; set; }  

        public DateTime? StartDate { get; set; }  

        public DateTime? EndDate { get; set; }  

        public string? Description { get; set; }  

        public string? Status { get; set; }  

        public bool IsActive { get; set; } = true;  

        public int? CreatedBy { get; set; }

        public DateTime? CreatedOn { get; set; } = DateTime.Now;

        public int? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }

        [NotMapped]
        public string? Action { get; set; }

        [NotMapped]
        public string? GoalName { get; set; }
        [Range(0, 100)]
        public int? Progress { get; set; } = 0;
        public int? UserID { get; set; } 
        [NotMapped]
        public string? Name { get; set; } 



    }
}
