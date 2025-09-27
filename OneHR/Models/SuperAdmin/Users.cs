namespace OneHR.Models.SuperAdmin
{
    public class Users
    {
        public int Id { get; set; }
        public int? CompanyId { get; set; }
        public string? CompanyCode { get; set; }
        public int? RoleMasterId { get; set; }
        public string? RoleName { get; set; }
        public int? DepartmentId { get; set; }
        public string? DepartmentName { get; set; }
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? Password { get; set; }
        public bool? IsRemember { get; set; }
        public DateTime? CreatedDate { get; set; }
        public bool? IsAvailable { get; set; }
        public bool? IsActive { get; set; }
        public string? Action { get; set; }
    }
}
