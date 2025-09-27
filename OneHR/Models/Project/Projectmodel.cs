using System.ComponentModel.DataAnnotations;
namespace OneHR.Models.Projects
{
    public class Projectmodel
    {
        
            [Key]
            public int? Id { get; set; }
            public string? ProjectName { get; set; }
            public string? ProjectImage { get; set; }
            public int ClientId { get; set; }
            public string? ClientName { get; set; }
            public string? ClientContact { get; set; }
            public DateTime? StartDate { get; set; }
            public DateTime? EndDate { get; set; }
            public int? PriorityId { get; set; }
            public string? PriorityName { get; set; }
            public int? ProjectValue { get; set; }
            public string? PriceType { get; set; }
            public string? UploadFiles { get; set; }
            public string? Description { get; set; }
            public bool? IsActive { get; set; }
            public DateTime? CreatedDate { get; set; }
            public string? Action { get; set; }
            public string? Teams { get; set; }
            public string? Leads { get; set; }
            public string? Manager { get; set; }
            public string? Tags { get; set; }
            public string? Status { get; set; }

    }
}
