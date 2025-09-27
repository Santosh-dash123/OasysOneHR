using System.ComponentModel.DataAnnotations;

namespace OneHR.Models
{
    public class Employee
    {
        [Key]
        public int? Id { get; set; }
        public string? EmpId { get; set; }
            public string? FirstName { get; set; }
            public string? LastName { get; set; }
        public DateTime? JoiningDate { get; set; }
        public string? UserName { get; set; }
        public string? EmailId { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Company { get; set; }
        public string? AadharCard { get; set; }
        public string? EmployeeProfile { get; set; }
        public string? CompanyName { get; set; }
        public string? About { get; set; }
        public string? Password { get; set; }
        public DateTime? CreatedOn { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public string? ModifiedBy { get; set; }
        public bool? IsActive { get; set; } = true;
        public int? DepartmentId { get; set; }
        public int? DesignationId { get; set; }
        public string? Gender { get; set; }
        public DateTime? DOB { get; set; }
        public string? Address { get; set; }
        public string? PassportNo { get; set; }
        public DateTime? PassportExpDate { get; set; }
        public string? Nationality { get; set; }
        public string? Religion { get; set; }
        public string? MartialStatus { get; set; }
        public string? EmployementSpouse { get; set; }
        public string? NoOfChildren { get; set; }
        public string? Action { get; set; }
        public int? ShiftId { get; set; }



    }
}
