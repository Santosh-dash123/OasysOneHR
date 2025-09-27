using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
     
    public class AssetsType
    {
        [Key]
        public int? ID { get; set; }
        public int? AssetId { get; set; }
        [NotMapped]
        public int? BrandId { get; set; }
        public string? AssetCode { get; set; } 
        public string? AssetCategory { get; set; }
        public string? AssetName { get; set; }
        public string? BrandName { get; set; }
        public string? CompanyCode { get; set; }
        public DateTime? PurchaseDate { get; set; }
        public string? Warranty { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public decimal? Amount { get; set; }
        public string? Status { get; set; }  
        public bool IsActive { get; set; }
        public int? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public string? ImagePath { get; set; }   // saved path of uploaded image

        //SP Action (INSERT / UPDATE / DELETE)
        [NotMapped]
        public string? Action { get; set; }

        [NotMapped]
        public IFormFile? AssetImage { get; set; } // upload only, not in DB
    }



}
