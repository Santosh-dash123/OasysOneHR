using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class Holiday
    {
        [Key]
        public int ID { get; set; } 
        public string? HolidayName { get; set; }
        public DateTime? HolidayDate { get; set; }
        public string? H_Description { get; set; } 
        public int? StatusId { get; set; } 
        public bool IsActive { get; set; } = true; 
        public int? CreatedBy { get; set; } 
        public DateTime? CreatedOn { get; set; } = DateTime.Now; 
        public int? ModifiedBy { get; set; } 
        public DateTime? ModifiedOn { get; set; } 
         
        public string? Action { get; set; }

        [NotMapped]
        public string? StatusName { get; set; }

        [NotMapped]
        public int? year { get; set; }
        public string? CompanyCode { get; set; }
    }

}
