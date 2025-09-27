using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using System.Data;



namespace OneHR.Controllers
{
    public class EmployeeDetailsController : Controller
    {
        private readonly ILogger<CompanyController> _logger;
        private readonly string _connectionString;
        public EmployeeDetailsController(ILogger<CompanyController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _connectionString = configuration.GetConnectionString("HRConnection");
        }

        //public IActionResult EmployeeDetails()
        //{
        //    return View();
        //}
        [HttpGet]
        //public JsonResult EmployeeDetails(int empId)
        //{
        //    var dt = new DataTable();

        //    using (SqlConnection conn = new SqlConnection(_connectionString))
        //    {
        //        using (SqlCommand cmd = new SqlCommand("GetEmployeeDetails", conn))
        //        {
        //            cmd.CommandType = CommandType.StoredProcedure;
        //            cmd.Parameters.AddWithValue("@EmpId", empId);

        //            using (SqlDataAdapter da = new SqlDataAdapter(cmd))
        //            {
        //                da.Fill(dt);
        //            }
        //        }
        //    }

        //    if (dt.Rows.Count > 0)
        //    {
        //        var row = dt.Rows[0];
        //        var result = new
        //        {
        //            Id = row["Id"],
        //            EmpId = row["EmpId"],
        //            FirstName = row["FirstName"],
        //            LastName = row["LastName"],
        //            FullName = $"{row["FirstName"]} {row["LastName"]}",
        //            JoiningDate = Convert.ToDateTime(row["JoiningDate"]).ToString("dd MMM yyyy"),
        //            EmailId = row["EmailId"],
        //            PhoneNumber = row["PhoneNumber"],
        //            DepartmentName = row["DepartmentName"],
        //            DesignationName = row["DesignationName"],
        //            CompanyName = row["CompanyName"],
        //            About = row["About"],
        //            EmployeeProfile = row["EmployeeProfile"]
        //        };

        //        return Json(result);
        //    }

        //    return Json(null);
        //}

        public IActionResult EmployeeDetails()
        {
            return View();
        }

        public IActionResult Index()
        {
            return View();
        }





        ///////////////////////////////////////////////////////////////////////////
        //Insert Bank Info
        [HttpPost]
        public JsonResult InsertBankInfo(int EmpId, string BankName, string AccountNo, string IFSCCODE, string Branch, string CreatedBy)
        {
            try
            {
                
                string createdByUser = User?.Identity?.Name ?? "Unknown"; 
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_InsertBankInfo", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@EmpId", EmpId);
                    cmd.Parameters.AddWithValue("@BankName", BankName);
                    cmd.Parameters.AddWithValue("@AccountNo", AccountNo);
                    cmd.Parameters.AddWithValue("@IFSCCODE", IFSCCODE);
                    cmd.Parameters.AddWithValue("@Branch", Branch);
                    cmd.Parameters.AddWithValue("@CreatedBy", createdByUser);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                // Return the new row's values to render on page  
                return Json(new
                {
                    success = true,
                    data = new
                    {
                        BankName = BankName,
                        AccountNo = AccountNo,
                        IFSCCODE = IFSCCODE,
                        Branch = Branch
                    }
                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }


        //////////////////////////////////////////////////////////////////////////
        ///

        //Insert Bank Info
        [HttpPost]
        public JsonResult InsertFamilyInfo(int EmpId, string Name, string Relationship, string DOB, string MobileNo, string CreatedBy)
        {
            try
            {

                string createdByUser = User?.Identity?.Name ?? "Unknown";
                if (!DateTime.TryParse(DOB, out DateTime parsedDOB))
                {
                    return Json(new { success = false, message = "Invalid DOB format." });
                }
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_InsertFamilyInfo", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@EmpId", EmpId);
                    cmd.Parameters.AddWithValue("@Name", Name);
                    cmd.Parameters.AddWithValue("@Relationship", Relationship);
                    cmd.Parameters.AddWithValue("@DOB", parsedDOB);
                    cmd.Parameters.AddWithValue("@MobileNo", MobileNo);
                    cmd.Parameters.AddWithValue("@CreatedBy", createdByUser);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                // Return the new row's values to render on page  
                return Json(new
                {
                    success = true,
                    data = new
                    {
                        Name = Name,
                        Relationship = Relationship,
                        DOB = DOB,
                        MobileNo = MobileNo
                    }
                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }



        //Insert Education Details
        [HttpPost]
        public IActionResult InsertEducationInfo(int EmpId, string Institution, string Course, string StartDate, string EndDate)
        {
            try
            {
                string createdBy = User?.Identity?.Name ?? "Admin";

                DateTime parsedStart = DateTime.Parse(StartDate);
                DateTime parsedEnd = DateTime.Parse(EndDate);

                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_InsertEducationInfo", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@EmpId", EmpId);
                    cmd.Parameters.AddWithValue("@Institution", Institution);
                    cmd.Parameters.AddWithValue("@Course", Course);
                    cmd.Parameters.AddWithValue("@StartDate", parsedStart);
                    cmd.Parameters.AddWithValue("@EndDate", parsedEnd);
                    cmd.Parameters.AddWithValue("@CreatedBy", createdBy);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                ViewBag.Message = "Education record saved successfully.";
            }
            catch (Exception ex)
            {
                ViewBag.Message = "Error: " + ex.Message;
            }

            return View();
        }


        //Insert Experience Details
        [HttpPost]
        public IActionResult InsertExperienceInfo(int EmpId, string PreviousCompanyName, string Designation, string StartDate, string EndDate)
        {
            try
            {
                string createdBy = User?.Identity?.Name ?? "Admin";

                DateTime parsedStart = DateTime.Parse(StartDate);
                DateTime parsedEnd = DateTime.Parse(EndDate);

                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_InsertExperienceInfo", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@EmpId", EmpId);
                    cmd.Parameters.AddWithValue("@Previouscompany", PreviousCompanyName);
                    cmd.Parameters.AddWithValue("@Designation", Designation);
                    cmd.Parameters.AddWithValue("@StartDate", parsedStart);
                    cmd.Parameters.AddWithValue("@EndDate", parsedEnd);
                    cmd.Parameters.AddWithValue("@CreatedBy", createdBy);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                ViewBag.Message = "Experience record saved successfully.";
            }
            catch (Exception ex)
            {
                ViewBag.Message = "Error: " + ex.Message;
            }

            return View();
        }


        //Insert Personal Information Details
        [HttpPost]
        public IActionResult InsertPersonalInfo(int EmpId, string PassportNo, string PassportExpDate, string Nationality, string Religion,
                                                string MaritalStatus, string EmployementSpouse, string NoOfChildren)
        {
            try
            {
                string createdBy = User?.Identity?.Name ?? "Admin";

                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("EmployeePersonalInfo", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@EmpId", EmpId);
                    cmd.Parameters.AddWithValue("@PassportNo", PassportNo);
                    cmd.Parameters.AddWithValue("@PassportExpDate", DateTime.Parse(PassportExpDate));
                    cmd.Parameters.AddWithValue("@Nationality", Nationality);
                    cmd.Parameters.AddWithValue("@Religion", Religion);
                    cmd.Parameters.AddWithValue("@MaritalStatus", MaritalStatus);
                    cmd.Parameters.AddWithValue("@EmployementSpouse", EmployementSpouse);
                    cmd.Parameters.AddWithValue("@NoOfChildren", NoOfChildren);
                    cmd.Parameters.AddWithValue("@CreatedBy", createdBy);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                return Json(new { success = true, message = "Employee personal info saved successfully." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
            }



        [HttpPost]
        public IActionResult Save(sp_InsertBankInfo model)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    using (SqlCommand cmd = new SqlCommand("sp_EmployeePersonalInfo", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@EmpId", model.EmpId);
                        cmd.Parameters.AddWithValue("@Gender", (object?)model.Gender ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Dob", (object?)model.Dob ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Address", (object?)model.Address ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PassportNo", (object?)model.PassportNo ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PassportExpDate", (object?)model.PassportExpDate ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Nationality", (object?)model.Nationality ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Religion", (object?)model.Religion ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@MartialStatus", (object?)model.MartialStatus ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Spouse", (object?)model.Spouse ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@NoOfChildren", (object?)model.NoOfChildren ?? DBNull.Value);

                        conn.Open();
                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = "Personal Info saved successfully" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        public JsonResult GetEmployeeFullProfile(int empId)
        {
            EmployeeProfileDetailsModel profile = null;

            using (SqlConnection con = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_GetEmployeeFullProfile", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@EmpId", empId);
                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    while (dr.Read())
                    {
                        // Create main employee profile only once
                        if (profile == null)
                        {
                            profile = new EmployeeProfileDetailsModel
                            {
                                Id = dr["Id"] != DBNull.Value ? Convert.ToInt32(dr["Id"]) : 0,
                                EmpId = dr["EmpId"]?.ToString(),
                                FullName = dr["FullName"]?.ToString(),
                                EmployeeProfile = dr["EmployeeProfile"]?.ToString(),
                                JoiningDate = dr["JoiningDate"] != DBNull.Value ? Convert.ToDateTime(dr["JoiningDate"]) : (DateTime?)null,
                                PhoneNumber = dr["PhoneNumber"]?.ToString(),
                                EmailId = dr["EmailId"]?.ToString(),
                                About = dr["About"]?.ToString(),
                                DesignationName = dr["DesignationName"]?.ToString(),
                                DepartmentName = dr["DepartmentName"]?.ToString(),
                                Gender = dr["Gender"]?.ToString(),
                                Dob = dr["Dob"] != DBNull.Value ? Convert.ToDateTime(dr["Dob"]) : (DateTime?)null,
                                Address = dr["Address"]?.ToString(),
                                PassportNo = dr["PassportNo"]?.ToString(),
                                PassportExpDate = dr["PassportExpDate"] != DBNull.Value ? Convert.ToDateTime(dr["PassportExpDate"]) : (DateTime?)null,
                                Nationality = dr["Nationality"]?.ToString(),
                                Religion = dr["Religion"]?.ToString(),
                                MartialStatus = dr["MartialStatus"]?.ToString(),
                                Spouse = dr["Spouse"] != DBNull.Value ? Convert.ToBoolean(dr["Spouse"]) : (bool?)null,
                                NoOfChildren = dr["NoOfChildren"] != DBNull.Value ? Convert.ToInt32(dr["NoOfChildren"]) : (int?)null,
                                BankName = dr["BankName"]?.ToString(),
                                AccountNo = dr["AccountNo"]?.ToString(),
                                IFSCCODE = dr["IFSCCODE"]?.ToString(),
                                Branch = dr["Branch"]?.ToString()
                            };
                        }

                        // Add Project (if exists in row)
                        if (dr["ProjectName"] != DBNull.Value)
                        {
                            profile.Projects.Add(new ProjectModel
                            {
                                ProjectName = dr["ProjectName"]?.ToString(),
                                ProjectImage = dr["ProjectImage"]?.ToString(),
                                ManagerName = dr["ManagerName"]?.ToString(),
                                LeadNames = dr["LeadNames"]?.ToString(),
                                TeamNames = dr["TeamNames"]?.ToString()
                            });
                        }

                        // Add Education
                        if (dr["Institution"] != DBNull.Value)
                        {
                            profile.Education.Add(new EducationModel
                            {
                                Institution = dr["Institution"]?.ToString(),
                                Course = dr["Course"]?.ToString(),
                                EduStartDate = dr["EduStartDate"] != DBNull.Value ? Convert.ToDateTime(dr["EduStartDate"]) : (DateTime?)null,
                                EduEndDate = dr["EduEndDate"] != DBNull.Value ? Convert.ToDateTime(dr["EduEndDate"]) : (DateTime?)null
                            });
                        }

                        // Add Experience
                        if (dr["PreviousCompanyName"] != DBNull.Value)
                        {
                            profile.Experience.Add(new ExperienceModel
                            {
                                PreviousCompanyName = dr["PreviousCompanyName"]?.ToString(),
                                ExpDesignation = dr["ExpDesignation"]?.ToString(),
                                ExpStartDate = dr["ExpStartDate"] != DBNull.Value ? Convert.ToDateTime(dr["ExpStartDate"]) : (DateTime?)null,
                                ExpEndDate = dr["ExpEndDate"] != DBNull.Value ? Convert.ToDateTime(dr["ExpEndDate"]) : (DateTime?)null
                            });
                        }

                        // 🔹 Add Family Member
                        if (dr["FamilyMemberName"] != DBNull.Value)
                        {
                            profile.Family.Add(new FamilyModel
                            {
                                FamilyMemberName = dr["FamilyMemberName"]?.ToString(),
                                Relationship = dr["Relationship"]?.ToString(),
                                FamilyDOB = dr["FamilyDOB"] != DBNull.Value ? Convert.ToDateTime(dr["FamilyDOB"]) : (DateTime?)null,
                                MobileNo = dr["MobileNo"]?.ToString()
                            });
                        }

                        // 🔹 Add Asset
                        if (dr["AssetName"] != DBNull.Value)
                        {
                            profile.Assets.Add(new AssetModel
                            {
                                AssetCategory = dr["AssetCategory"]?.ToString(),
                                AssetName = dr["AssetName"]?.ToString(),
                                ImagePath = dr["ImagePath"]?.ToString(),
                                AssetCode = dr["AssetCode"]?.ToString(),
                                AssignedDate = dr["AssignedDate"] != DBNull.Value ? Convert.ToDateTime(dr["AssignedDate"]) : (DateTime?)null
                            });
                        }
                    }
                }
            }

            return Json(profile);
        }

        //[HttpGet]
        //public JsonResult GetEmployeeFullProfile(int empId)
        //{
        //    List<EmployeeProfileDetailsModel> profileData = new List<EmployeeProfileDetailsModel>();

        //    using (SqlConnection con = new SqlConnection(_connectionString))
        //    using (SqlCommand cmd = new SqlCommand("sp_GetEmployeeFullProfile", con))
        //    {
        //        cmd.CommandType = CommandType.StoredProcedure;
        //        cmd.Parameters.AddWithValue("@EmpId", empId);
        //        con.Open();
        //        using (SqlDataReader dr = cmd.ExecuteReader())
        //        {
        //            while (dr.Read())
        //            {
        //                var model = new EmployeeProfileDetailsModel
        //                {
        //                    Id = dr["Id"] != DBNull.Value ? Convert.ToInt32(dr["Id"]) : 0,
        //                    EmpId = dr["EmpId"]?.ToString(),
        //                    FullName = dr["FullName"]?.ToString(),
        //                    EmployeeProfile = dr["EmployeeProfile"]?.ToString(),
        //                    JoiningDate = dr["JoiningDate"] != DBNull.Value ? Convert.ToDateTime(dr["JoiningDate"]) : (DateTime?)null,
        //                    PhoneNumber = dr["PhoneNumber"]?.ToString(),
        //                    EmailId = dr["EmailId"]?.ToString(),
        //                    About = dr["About"]?.ToString(),

        //                    DesignationName = dr["DesignationName"]?.ToString(),
        //                    DepartmentName = dr["DepartmentName"]?.ToString(),

        //                    Gender = dr["Gender"]?.ToString(),
        //                    Dob = dr["Dob"] != DBNull.Value ? Convert.ToDateTime(dr["Dob"]) : (DateTime?)null,
        //                    Address = dr["Address"]?.ToString(),
        //                    PassportNo = dr["PassportNo"]?.ToString(),
        //                    PassportExpDate = dr["PassportExpDate"] != DBNull.Value ? Convert.ToDateTime(dr["PassportExpDate"]) : (DateTime?)null,
        //                    Nationality = dr["Nationality"]?.ToString(),
        //                    Religion = dr["Religion"]?.ToString(),
        //                    MartialStatus = dr["MartialStatus"]?.ToString(),
        //                    Spouse = dr["Spouse"] != DBNull.Value ? Convert.ToBoolean(dr["Spouse"]) : (bool?)null,
        //                    NoOfChildren = dr["NoOfChildren"] != DBNull.Value ? Convert.ToInt32(dr["NoOfChildren"]) : (int?)null,

        //                    BankName = dr["BankName"]?.ToString(),
        //                    AccountNo = dr["AccountNo"]?.ToString(),
        //                    IFSCCODE = dr["IFSCCODE"]?.ToString(),
        //                    Branch = dr["Branch"]?.ToString(),

        //                    FamilyMemberName = dr["FamilyMemberName"]?.ToString(),
        //                    Relationship = dr["Relationship"]?.ToString(),
        //                    FamilyDOB = dr["FamilyDOB"] != DBNull.Value ? Convert.ToDateTime(dr["FamilyDOB"]) : (DateTime?)null,
        //                    MobileNo = dr["MobileNo"]?.ToString(),

        //                    Institution = dr["Institution"]?.ToString(),
        //                    Course = dr["Course"]?.ToString(),
        //                    EduStartDate = dr["EduStartDate"] != DBNull.Value ? Convert.ToDateTime(dr["EduStartDate"]) : (DateTime?)null,
        //                    EduEndDate = dr["EduEndDate"] != DBNull.Value ? Convert.ToDateTime(dr["EduEndDate"]) : (DateTime?)null,

        //                    PreviousCompanyName = dr["PreviousCompanyName"]?.ToString(),
        //                    ExpDesignation = dr["ExpDesignation"]?.ToString(),
        //                    ExpStartDate = dr["ExpStartDate"] != DBNull.Value ? Convert.ToDateTime(dr["ExpStartDate"]) : (DateTime?)null,
        //                    ExpEndDate = dr["ExpEndDate"] != DBNull.Value ? Convert.ToDateTime(dr["ExpEndDate"]) : (DateTime?)null,

        //                    ProjectName = dr["ProjectName"]?.ToString(),
        //                    ProjectImage = dr["ProjectImage"]?.ToString(),
        //                    ManagerName = dr["ManagerName"]?.ToString(),
        //                    LeadNames = dr["LeadNames"]?.ToString(),
        //                    TeamNames = dr["TeamNames"]?.ToString(),

        //                    AssetCategory = dr["AssetCategory"]?.ToString(),
        //                    AssetName = dr["AssetName"]?.ToString(),
        //                    ImagePath = dr["ImagePath"]?.ToString(),
        //                    AssetCode = dr["AssetCode"]?.ToString(),
        //                    AssignedDate = dr["AssignedDate"] != DBNull.Value ? Convert.ToDateTime(dr["AssignedDate"]) : (DateTime?)null
        //                };

        //                profileData.Add(model);
        //            }
        //        }
        //    }

        //    return Json(profileData);
        //}

    }
}
