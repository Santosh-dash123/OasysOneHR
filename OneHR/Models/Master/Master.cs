using System.ComponentModel.DataAnnotations;
namespace OneHR.Models.Master
{
    public class Master
    {
        public class CompanyMst
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public string? CompanyCode { get; set; }
            public DateTime? CreatedOn{ get; set; }
            public bool? IsActive { get; set; }
        }

        public class IndustryMst
        {
            [Key]
            public int Id { get; set; }
            public string? IndustryName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class CurrencyMst
        {
            [Key]
            public int Id { get; set; }
            public string? CurrencyName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class LanguageMst
        {
            [Key]
            public int Id { get; set; }
            public string? LanguageName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class CountryMst
        {
            [Key]
            public int Id { get; set; }
            public string? CountryName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class StateMst
        {
            [Key]
            public int StateId { get; set; }
            public int CountryId { get; set; }
            public string? StateName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class CityMst
        {
            [Key]
            public int CityId { get; set; }
            public int StateId { get; set; }
            public string? CityName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class DealStatusMst
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class ProjectMst
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class SourceMst
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class PriorityMst
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }
        public class Tags
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }
        public class Clients
        {
            [Key]
            public int ID { get; set; }
            public string? Name { get; set; }
            public DateTime? CreatedOn { get; set; }
            public bool? IsActive { get; set; }
        }
        public class RoleMaster
        {
            [Key]
            public int ID { get; set; }
            public string? RoleMasterName { get; set; }
            public DateTime? CreatedDate { get; set; }
            public bool? IsActive { get; set; }
        }

        public class Status
        {
            [Key]
            public int StatusId { get; set; }

            public string? StatusName { get; set; }
            public DateTime? CreatedOn { get; set; }
            public bool? IsActive { get; set; }
        }

        public class TeamMembers
        {
            [Key]
            public int Id { get; set; }
            public string? Name { get; set; }
            public string? CompanyCode { get; set; }
            public int DepartmentId { get; set; }
            public bool? IsLead { get; set; }
            public bool? IsManager { get; set; }
            public bool? IsActive { get; set; }
            public DateTime CreatedDate { get; set; }
        }

        public class Designations
        {
            public int Id { get; set; }
            public int? StatusId { get; set; }
            public string? DesignationName { get; set; }
            public int? DepartmentId { get; set; }
            public int? GradeId { get; set; }
            public DateTime? CreatedOn { get; set; }
            public string? CreatedBy { get; set; }
            public DateTime? ModifiedOn { get; set; }
            public string? ModifiedBy { get; set; }
            public bool? IsActive { get; set; }
        }

        public class Shifts
        {
            [Key]
            public int Id { get; set; }
            public string? ShiftName { get; set; }
            public string? Location { get; set; }
            //public string? CompanyCode { get; set; }
            public DateTime? CreatedOn { get; set; }
            //public string? CreatedBy { get; set; }
            //public DateTime? ModifiedOn { get; set; }
            //public string? ModifiedBy { get; set; }
            public bool? IsActive { get; set; }

        }

    }
}
