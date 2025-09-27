using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using OneHR.Models.Company;
using System.Data;

namespace OneHR.Controllers
{
    public class CompanyController : Controller
    {
        private readonly ILogger<CompanyController> _logger;
        private readonly string _connectionString;
        public CompanyController(ILogger<CompanyController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _connectionString = configuration.GetConnectionString("HRConnection");
        }
        [HttpGet]
        public IActionResult Company()
        {
            ViewBag.PlanType = new List<SelectListItem>();
            ViewBag.Currency = new List<SelectListItem>();
            ViewBag.Language = new List<SelectListItem>();

            using (SqlConnection conn = new SqlConnection(_connectionString))
            {
                conn.Open();

                // Plan Type
                using (SqlCommand cmd = new SqlCommand("SELECT Id, PlanType FROM PlanType WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.PlanType.Add(new SelectListItem
                        {
                            Value = reader["Id"].ToString(),
                            Text = reader["PlanType"].ToString()
                        });
                    }
                }

                // Currency
                using (SqlCommand cmd = new SqlCommand("SELECT Id, Currency FROM Currency WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.Currency.Add(new SelectListItem
                        {
                            Value = reader["Id"].ToString(),
                            Text = reader["Currency"].ToString()
                        });
                    }
                }

                // Language
                using (SqlCommand cmd = new SqlCommand("SELECT LanguageName FROM Language WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.Language.Add(new SelectListItem
                        {
                            Value = reader["LanguageName"].ToString(),
                            Text = reader["LanguageName"].ToString()
                        });
                    }
                }
            }

            return View();
        }


        [HttpPost]
        public IActionResult InsertCompany(IFormCollection form, IFormFile CompanyProfileImage)
        {
            try
            {
                string imagePath = null;

                // Save uploaded image
                if (CompanyProfileImage != null && CompanyProfileImage.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                    if (!Directory.Exists(uploadDir))
                        Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid().ToString() + Path.GetExtension(CompanyProfileImage.FileName);
                    string fullPath = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        CompanyProfileImage.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                // Convert and clean inputs
                int id = 0;
                if (!string.IsNullOrEmpty(form["Id"]))
                    int.TryParse(form["Id"], out id);

                int planTypeId = 0;
                if (!string.IsNullOrEmpty(form["PlanTypeId"]))
                    int.TryParse(form["PlanTypeId"], out planTypeId);
                if (!string.IsNullOrEmpty(form["PlanTypeIdEdit"]))
                    int.TryParse(form["PlanTypeIdEdit"], out planTypeId);

                int currencyId = 0;
                if (!string.IsNullOrEmpty(form["CurrencyId"]))
                    int.TryParse(form["CurrencyId"], out currencyId);
                if (!string.IsNullOrEmpty(form["CurrencyIdEdit"]))
                    int.TryParse(form["CurrencyIdEdit"], out currencyId);

                string language = form["Language"].ToString() != "" ? form["Language"].ToString() : form["LanguageEdit"].ToString();
                bool status = (form["Status"].ToString() != "" ? form["Status"].ToString() : form["StatusEdit"].ToString()).ToLower() == "true";


                // Insert into DB
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_InsertOrUpdateCompany", conn))
                {
                    conn.Open();
                    cmd.CommandType = CommandType.StoredProcedure;

                    var addCompany = new Company.AddCompany
                    {
                        Id = id,
                        Name = form["Name"].ToString(),
                        Email = form["Email"].ToString(),
                        AccountURL = form["AccountURL"].ToString(),
                        Website = form["Website"].ToString(),
                        PhoneNumber = form["PhoneNumber"].ToString(),
                        Password = form["Password"].ToString(),
                        Address = form["Address"].ToString(),
                        PlanTypeId = planTypeId,
                        CurrencyId = currencyId,
                        Language = language,
                        CompanyProfileImagePath = imagePath ?? (object)DBNull.Value,
                        CreatedBy = "System",
                        IsActive = true
                    };

                    cmd.Parameters.AddWithValue("@Id", addCompany.Id);
                    cmd.Parameters.AddWithValue("@Name", addCompany.Name);
                    cmd.Parameters.AddWithValue("@Email", addCompany.Email);
                    cmd.Parameters.AddWithValue("@AccountURL", addCompany.AccountURL);
                    cmd.Parameters.AddWithValue("@Website", addCompany.Website);
                    cmd.Parameters.AddWithValue("@PhoneNumber", addCompany.PhoneNumber);
                    cmd.Parameters.AddWithValue("@Password", addCompany.Password);
                    cmd.Parameters.AddWithValue("@ConfirmPassword", addCompany.Password);
                    cmd.Parameters.AddWithValue("@Address", addCompany.Address);
                    cmd.Parameters.AddWithValue("@PlanTypeId", planTypeId);
                    cmd.Parameters.AddWithValue("@CurrencyId", currencyId);
                    cmd.Parameters.AddWithValue("@Language", language);
                    cmd.Parameters.AddWithValue("@Status", status);
                    cmd.Parameters.AddWithValue("@CompanyProfileImagePath", imagePath ?? (object)DBNull.Value);                   
                    cmd.Parameters.AddWithValue("@CreatedBy", "system");                    
                    cmd.Parameters.AddWithValue("@IsActive", addCompany.IsActive);
                                       
                    var newId = cmd.ExecuteScalar();
                    ViewBag.Message = $"Company Details Added Successfully : {newId}";
                }
                if(id > 0)
                {
                    TempData["Success"] = "Company Details Updated Successfully!";
                }
                else
                {
                    TempData["Success"] = "Company Details Added Successfully!";
                }
                return RedirectToAction("Company");
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                TempData["Failure"] = "Something Went Wrong !";
                return RedirectToAction("CustomError", "Home", new { errorId = Guid.NewGuid() });
            }
        }

        [HttpPost]
        public IActionResult DeleteCompanies([FromBody] List<int> companyIds)
        {
            if (companyIds == null || !companyIds.Any())
                return Json(new { success = false, message = "No companies selected." });

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    foreach (var id in companyIds)
                    {
                        using (SqlCommand cmd = new SqlCommand("sp_DeleteCompany", conn))
                        {
                            cmd.CommandType = CommandType.StoredProcedure;
                            cmd.Parameters.AddWithValue("@Id", id);
                            cmd.ExecuteNonQuery();
                        }
                    }
                }

                return Json(new { success = true, message = "Selected companies deleted successfully." });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = ex.Message });
            }
        }


        #region no of  Company show in dashboard
        [HttpGet]
        public JsonResult GetCompanyCounts()
        {
            var result = new Dictionary<string, int>
            {
                ["TotalCompanies"] = 0,
                ["ActiveCompanies"] = 0,
                ["InactiveCompanies"] = 0,
                ["NewCompanies"] = 0
            };

            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_GetCompanyDashboardCounts", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                conn.Open();

                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    if (reader.HasRows && reader.Read())
                    {
                        result["TotalCompanies"] = reader["TotalCompanies"] != DBNull.Value ? Convert.ToInt32(reader["TotalCompanies"]) : 0;
                        result["ActiveCompanies"] = reader["ActiveCompanies"] != DBNull.Value ? Convert.ToInt32(reader["ActiveCompanies"]) : 0;
                        result["InactiveCompanies"] = reader["InactiveCompanies"] != DBNull.Value ? Convert.ToInt32(reader["InactiveCompanies"]) : 0;
                        result["NewCompanies"] = reader["NewCompanies"] != DBNull.Value ? Convert.ToInt32(reader["NewCompanies"]) : 0;
                    }
                }
            }

            return Json(result);
        }

        #endregion

        
        #region 
        public IActionResult GetCompanies(int status = -1, string filter = null, int planTypeId = -1)
        {
            var companies = new List<Dictionary<string, object>>();

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("CompanyDetails", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    // Add parameters safely
                    cmd.Parameters.AddWithValue("@Status", status == -1 ? (object)DBNull.Value : status);
                    cmd.Parameters.AddWithValue("@Filter", string.IsNullOrEmpty(filter) ? (object)DBNull.Value : filter);
                    cmd.Parameters.AddWithValue("@PlanTypeId", planTypeId == -1 ? (object)DBNull.Value : planTypeId);

                    conn.Open();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            var company = new Dictionary<string, object>();

                            for (int i = 0; i < reader.FieldCount; i++)
                            {
                                company[reader.GetName(i)] = reader.IsDBNull(i) ? null : reader.GetValue(i);
                            }

                            companies.Add(company);
                        }
                    }
                }

                return Json(companies);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        public IActionResult GetParticularCompanie(int Id = -1)
        {
            var companies = new List<Dictionary<string, object>>();

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("GetParticularCompanyDetails", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    // Add parameters safely
                    cmd.Parameters.AddWithValue("@Id", Id == -1 ? (object)DBNull.Value : Id);

                    conn.Open();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            var company = new Dictionary<string, object>();

                            for (int i = 0; i < reader.FieldCount; i++)
                            {
                                company[reader.GetName(i)] = reader.IsDBNull(i) ? null : reader.GetValue(i);
                            }

                            companies.Add(company);
                        }
                    }
                }

                return Json(companies);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        #endregion

        public IActionResult EditCompany(int id)
        {
            // Prepare dropdowns
            ViewBag.PlanType = new List<SelectListItem>();
            ViewBag.Currency = new List<SelectListItem>();
            ViewBag.Language = new List<SelectListItem>();

            using (SqlConnection conn = new SqlConnection(_connectionString))
            {
                conn.Open();

                // Plan Types
                using (SqlCommand cmd = new SqlCommand("SELECT Id, PlanType FROM PlanType WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.PlanType.Add(new SelectListItem
                        {
                            Value = reader["Id"].ToString(),
                            Text = reader["PlanType"].ToString()
                        });
                    }
                }

                // Currency
                using (SqlCommand cmd = new SqlCommand("SELECT Id, Currency FROM Currency WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.Currency.Add(new SelectListItem
                        {
                            Value = reader["Id"].ToString(),
                            Text = reader["Currency"].ToString()
                        });
                    }
                }

                // Languages
                using (SqlCommand cmd = new SqlCommand("SELECT LanguageName FROM Language WHERE IsActive = 1", conn))
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        ViewBag.Language.Add(new SelectListItem
                        {
                            Value = reader["LanguageName"].ToString(),
                            Text = reader["LanguageName"].ToString()
                        });
                    }
                }
            }

            var company = GetParticularCompanie(id); 
            return Json(company);  
        }


        #region pan type bind 
        [HttpGet]
        public IActionResult GetPlanTypes()
        {
            var planTypes = new List<Dictionary<string, object>>();

            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("SELECT Id, PlanType FROM PlanType WHERE IsActive = 1", conn))
            {
                conn.Open();
                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        planTypes.Add(new Dictionary<string, object>
                        {
                            ["Id"] = reader["Id"],
                            ["PlanType"] = reader["PlanType"].ToString()
                        });
                    }
                }
            }

            return Json(planTypes);
        }


        #endregion
        public IActionResult Index()
        {
            return View();
        }
    }
}
