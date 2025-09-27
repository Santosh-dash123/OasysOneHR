using System;
using System.ComponentModel.DataAnnotations;

namespace HROne.Models
{
    public class Brands
    {
        [Key]
        public int BrandId { get; set; }

        public string? BrandName { get; set; }

        public bool IsActive { get; set; } = true;

        public string? CreatedBy { get; set; }

        public DateTime CreatedOn { get; set; } = DateTime.Now;

        public string? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
    }
}
