using System.ComponentModel.DataAnnotations;

namespace OneHR.Models
{
    public class Attendance
    {
        [Key]
        public int Id { get; set; }
        public int UserId { get; set; }
        public DateTime AttendanceDate { get; set; }
        public DateTime? PunchIn { get; set; }
        public DateTime? PunchOut { get; set; }
        public decimal? WorkHours { get; set; }
    }
}
