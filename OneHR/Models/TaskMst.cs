using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models
{
    public class TaskMst
    {
        [Key]
            public int TaskId { get; set; }
            public string Title { get; set; }
            public DateTime? DueDate { get; set; }
            public int? ProjectId { get; set; }
            public string TeamMembers { get; set; }  // comma separated
            public string Tags { get; set; }         // comma separated
            public int? StatusId { get; set; }
            public int? PriorityId { get; set; }
            public string Visibility { get; set; }
             public int ? Progress { get; set; }
            public string Description { get; set; }
            public bool IsActive { get; set; } = true;

          // File Upload
          [NotMapped]
          public List<IFormFile> Files { get; set; }
    
    }
}
