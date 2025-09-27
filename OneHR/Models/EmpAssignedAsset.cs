using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class EmpAssignedAsset
    {
        [Key]
        public int ID { get; set; } 
        public int EmpId { get; set; }
        public int AssetsTypeId { get; set; }  
        public string? AssetCode { get; set; } 
        public string? CompanyCode { get; set; }
        public DateTime? AssignedDate { get; set; } = DateTime.Now; 
        public string? AssetDescription { get; set; } 
        public int? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; } = DateTime.Now;
        public int? ModifiedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public bool IsActive { get; set; } = true;

        // NotMapped properties for dynamic binding 

        [NotMapped]
        public string? UserName { get; set; }

        [NotMapped]
        public string? AssetName { get; set; }

        [NotMapped]
        public string? ImagePath { get; set; }



        public string? Action { get; set; }
    }
}
