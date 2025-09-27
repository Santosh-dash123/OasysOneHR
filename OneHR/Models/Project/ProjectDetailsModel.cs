using System.ComponentModel.DataAnnotations;
namespace OneHR.Models.Project
{
    public class ProjectDetailsModel
    {
        [Key]
        public int ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public string? ProjectImage { get; set; }
        public int? ProjectTotalCost { get; set; }
        public string? PriceType { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? Description { get; set; }
        public string? UploadFiles { get; set; }
        public bool IsActive { get; set; }
        public string? ClientName { get; set; }
        public string? PriorityName { get; set; }
        public string? Status { get; set; }
        public string? Teams { get; set; }
        public string? Leads { get; set; }
        public string? Manager { get; set; }
        public string? Tags { get; set; }
        public string? CreatedByName { get; set; }
        public string? TeamMembersDetails { get; set; }
        public string? LeadDetails { get; set; }
        public string? ManagerDetails { get; set; }

    }
}
