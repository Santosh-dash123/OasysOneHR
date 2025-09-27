
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace OneHR.Models
{
    public class Schedule
    {
        [Key]
        public int Id { get; set; }

        public int? DepartmentId { get; set; }
        public int? EmployeeId { get; set; }
        public DateTime? Date { get; set; }
        public int? ShiftId { get; set; }

        public DateTime? MinStartTime { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? MaxStartTime { get; set; }

        public DateTime? MinEndTime { get; set; }
        public DateTime? EndTime { get; set; }
        public DateTime? MaxEndTime { get; set; }

        public DateTime? BreakStartTime { get; set; }
        public DateTime? BreakTime { get; set; }
        public DateTime? BreakEndTime { get; set; }

        public bool? ExtraHours { get; set; }

        public DateTime? CreatedOn { get; set; }
        
        public string? CreatedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
        
        public string? ModifiedBy { get; set; }

        public bool? IsActive { get; set; }
        [NotMapped]
        public string? Action { get; set; }
    }
}
