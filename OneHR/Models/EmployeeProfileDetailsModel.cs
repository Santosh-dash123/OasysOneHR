namespace OneHR.Models
{
    public class EmployeeProfileDetailsModel
    {
        public int Id { get; set; }
        public string EmpId { get; set; }
        public string FullName { get; set; }
        public string EmployeeProfile { get; set; }
        public DateTime? JoiningDate { get; set; }
        public string? PhoneNumber { get; set; }
        public string? EmailId { get; set; }
        public string? About { get; set; }
        public string? DesignationName { get; set; }
        public string? DepartmentName { get; set; }
        public string? Gender { get; set; }
        public DateTime? Dob { get; set; }
        public string Address { get; set; }



        public string? PassportNo { get; set; }
        public DateTime? PassportExpDate { get; set; }
        public string? Nationality { get; set; }
        public string? Religion { get; set; }
        public string? MartialStatus { get; set; }
        public bool? Spouse { get; set; }
        public int? NoOfChildren { get; set; }

        public string? BankName { get; set; }
        public string? AccountNo { get; set; }
        public string? IFSCCODE { get; set; }
        public string? Branch { get; set; }
        
        //  Child Collections
        public List<ProjectModel> Projects { get; set; } = new List<ProjectModel>();
        public List<EducationModel> Education { get; set; } = new List<EducationModel>();
        public List<ExperienceModel> Experience { get; set; } = new List<ExperienceModel>();
        public List<AssetModel> Assets { get; set; } = new List<AssetModel>();
        public List<FamilyModel> Family { get; set; } = new List<FamilyModel>();
    }

    public class ProjectModel
    {
        public string? ProjectName { get; set; }
        public string? ProjectImage { get; set; }
        public string? ManagerName { get; set; }
        public string? LeadNames { get; set; }
        public string? TeamNames { get; set; }
    }

    public class EducationModel
    {
        public string? Institution { get; set; }
        public string? Course { get; set; }
        public DateTime? EduStartDate { get; set; }
        public DateTime? EduEndDate { get; set; }
    }

    public class ExperienceModel
    {
        public string? PreviousCompanyName { get; set; }
        public string? ExpDesignation { get; set; }
        public DateTime? ExpStartDate { get; set; }
        public DateTime? ExpEndDate { get; set; }
    }

    public class AssetModel
    {
        public string? AssetCategory { get; set; }
        public string? AssetName { get; set; }
        public string? ImagePath { get; set; }
        public string? AssetCode { get; set; }
        public DateTime? AssignedDate { get; set; }
    }

    public class FamilyModel
    {
        public string? FamilyMemberName { get; set; }
        public string? Relationship { get; set; }
        public DateTime? FamilyDOB { get; set; }
        public string? MobileNo { get; set; }
    }




    //public class EmployeeProfileDetailsModel
    //{
    //    public int Id { get; set; }
    //    public string? EmpId { get; set; }
    //    public string? FullName { get; set; }
    //    public string? EmployeeProfile { get; set; }
    //    public DateTime? JoiningDate { get; set; }
    //    public string? PhoneNumber { get; set; }
    //    public string? EmailId { get; set; }
    //    public string? About { get; set; }

    //    public string? DesignationName { get; set; }
    //    public string? DepartmentName { get; set; }

    //    public string? Gender { get; set; }
    //    public DateTime? Dob { get; set; }
    //    public string? Address { get; set; }
    //    public string? PassportNo { get; set; }
    //    public DateTime? PassportExpDate { get; set; }
    //    public string? Nationality { get; set; }
    //    public string? Religion { get; set; }
    //    public string? MartialStatus { get; set; }
    //    public bool? Spouse { get; set; }
    //    public int? NoOfChildren { get; set; }

    //    public string? BankName { get; set; }
    //    public string? AccountNo { get; set; }
    //    public string? IFSCCODE { get; set; }
    //    public string? Branch { get; set; }

    //    public string? FamilyMemberName { get; set; }
    //    public string? Relationship { get; set; }
    //    public DateTime? FamilyDOB { get; set; }
    //    public string? MobileNo { get; set; }

    //    public string? Institution { get; set; }
    //    public string? Course { get; set; }
    //    public DateTime? EduStartDate { get; set; }
    //    public DateTime? EduEndDate { get; set; }

    //    public string? PreviousCompanyName { get; set; }
    //    public string? ExpDesignation { get; set; }
    //    public DateTime? ExpStartDate { get; set; }
    //    public DateTime? ExpEndDate { get; set; }

    //    // Project Info
    //    public string? ProjectName { get; set; }
    //    public string? ProjectImage { get; set; }
    //    public string? ManagerName { get; set; }
    //    public string? LeadNames { get; set; }
    //    public string? TeamNames { get; set; }

    //    // Assets
    //    public string? AssetCategory { get; set; }
    //    public string? AssetName { get; set; }
    //    public string? ImagePath { get; set; }
    //    public string? AssetCode { get; set; }
    //    public DateTime? AssignedDate { get; set; }
    //}
}
