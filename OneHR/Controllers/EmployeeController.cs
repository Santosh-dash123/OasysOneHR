using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using System.Data;

namespace OneHR.Controllers
{
    public class EmployeeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly string _connectionString;

        public EmployeeController(ILogger<HomeController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _connectionString = configuration.GetConnectionString("HRConnection");
        }
        public IActionResult Index()
        {
            return View();
        }
        [HttpGet]
        public IActionResult Employee()
        {
            ViewBag.Departments = new List<SelectListItem>();
            ViewBag.Designations = new List<SelectListItem>();

            using (SqlConnection conn = new SqlConnection(_connectionString))
            {
                conn.Open();

                // Department dropdown
                using (SqlCommand cmd = new SqlCommand("DepartmentDetails", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", DBNull.Value);
                    cmd.Parameters.AddWithValue("@Filter", DBNull.Value);

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            ViewBag.Departments.Add(new SelectListItem
                            {
                                Value = reader["Id"].ToString(),
                                Text = reader["DepartmentName"].ToString()
                            });
                        }
                    }
                }

                // Designation dropdown
                using (SqlCommand cmd = new SqlCommand("DesignationDetails", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", DBNull.Value);
                    cmd.Parameters.AddWithValue("@Filter", DBNull.Value);

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            ViewBag.Designations.Add(new SelectListItem
                            {
                                Value = reader["Id"].ToString(),
                                Text = reader["DesignationName"].ToString()
                            });
                        }
                    }
                }
            }

            return View();
        }



        #region InsertEmployee
        [HttpPost]
        //public IActionResult InsertEmployee(IFormCollection form, IFormFile EmployeeProfile)
        //{
        //    try
        //    {
        //        string imagePath = null;

        //        if (EmployeeProfile != null && EmployeeProfile.Length > 0)
        //        {
        //            var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        //            if (!Directory.Exists(uploadsPath))
        //                Directory.CreateDirectory(uploadsPath);

        //            string fileName = Guid.NewGuid().ToString() + Path.GetExtension(EmployeeProfile.FileName);
        //            string filePath = Path.Combine(uploadsPath, fileName);

        //            using (var stream = new FileStream(filePath, FileMode.Create))
        //            {
        //                EmployeeProfile.CopyTo(stream);
        //            }

        //            imagePath = "/uploads/" + fileName;
        //        }

        //        using (SqlConnection conn = new SqlConnection(_connectionString))
        //        using (SqlCommand cmd = new SqlCommand("sp_InsertEmployee", conn))
        //        {
        //            cmd.CommandType = CommandType.StoredProcedure;
        //            conn.Open();

        //            cmd.Parameters.AddWithValue("@FirstName", form["FirstName"].ToString());
        //            cmd.Parameters.AddWithValue("@LastName", form["LastName"].ToString());
        //            cmd.Parameters.AddWithValue("@EmpId", form["EmpId"].ToString());
        //            cmd.Parameters.AddWithValue("@JoiningDate", Convert.ToDateTime(form["JoiningDate"].ToString()));
        //            cmd.Parameters.AddWithValue("@UserName", form["UserName"].ToString());
        //            cmd.Parameters.AddWithValue("@EmailId", form["EmailId"].ToString());
        //            cmd.Parameters.AddWithValue("@PhoneNumber", form["PhoneNumber"].ToString());
        //            cmd.Parameters.AddWithValue("@AadharCard", form["AadhaarNumber"].ToString());
        //            //cmd.Parameters.AddWithValue("@Company", form["Company"].ToString());
        //            cmd.Parameters.AddWithValue("@EmployeeProfile", imagePath ?? (object)DBNull.Value);
        //            cmd.Parameters.AddWithValue("@Company", form["CompanyName"].ToString());
        //            cmd.Parameters.AddWithValue("@About", form["About"].ToString());
        //            cmd.Parameters.AddWithValue("@Password", form["Password"].ToString());
        //            cmd.Parameters.AddWithValue("@CreatedOn", DateTime.Now); 
        //            cmd.Parameters.AddWithValue("@CreatedBy", "system");
        //            cmd.Parameters.AddWithValue("@DepartmentId", Convert.ToInt32(form["DepartmentId"].ToString()));
        //            cmd.Parameters.AddWithValue("@DesignationId", Convert.ToInt32(form["DesignationId"].ToString()));
        //            cmd.Parameters.AddWithValue("@IsActive", true);


        //            cmd.ExecuteNonQuery();
        //        }

        //        TempData["Success"] = "Employee inserted successfully!";
        //        return RedirectToAction("Employee"); 
        //    }
        //    catch (Exception ex)
        //    {
        //        TempData["Error"] = "Error: " + ex.Message;
        //        return RedirectToAction("Employee"); 
        //    }
        //}


        [HttpPost]
        public IActionResult SaveEmployee(Employee data, IFormFile? EmployeeProfile)
        {
            try
            {
                string? imagePath = null;

                // ✅ Save Employee Profile Image
                if (EmployeeProfile != null && EmployeeProfile.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads");
                    Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid() + Path.GetExtension(EmployeeProfile.FileName);
                    var path = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(path, FileMode.Create))
                    {
                        EmployeeProfile.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("sp_AddEmployee", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : (object)data.Id!);
                    cmd.Parameters.AddWithValue("@FirstName", (object?)data.FirstName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@LastName", (object?)data.LastName ?? DBNull.Value);
                    //cmd.Parameters.AddWithValue("@EmpId", (object?)data.EmpId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@JoiningDate", (object?)data.JoiningDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@UserName", (object?)data.UserName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmailId", (object?)data.EmailId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@PhoneNumber", (object?)data.PhoneNumber ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Company", (object?)data.Company ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AadharCard", (object?)data.AadharCard ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmployeeProfile", (object?)imagePath ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyName", (object?)data.CompanyName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@About", (object?)data.About ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Password", (object?)data.Password ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", "system");
                    cmd.Parameters.AddWithValue("@ModifiedBy", "system");
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)data.DepartmentId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DesignationId", (object?)data.DesignationId ?? DBNull.Value);
                    //cmd.Parameters.AddWithValue("@DesignationId", (object?)data.DesignationId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ShiftId", (object?)data.ShiftId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@IsActive", data.IsActive ?? true);

                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "INSERT");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }
                if (data.Action == "INSERT")
                {
                    return Json(new { success = true, message = "Employee Saved successfully!" });
                }
                else if (data.Action == "UPDATE")
                {
                    return Json(new { success = true, message = "Employee Updated successfully!" });
                }
                //else if (data.Action == "DELETE")
                //{
                //    return Json(new { success = true, message = "Employee Deleted successfully!" });
                //}

                return Json(new { success = false, message = "Action not recognized" });

            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error while saving employee: " + ex.Message });
            }
        }




        #endregion


        #region no of  Employee show in dashboard
        public JsonResult GetEmployeeCounts()
        {
            var result = new Dictionary<string, int>
            {
                ["TotalEmployees"] = 0,
                ["ActiveEmployees"] = 0,
                ["InactiveEmployees"] = 0,
                ["NewJoiners"] = 0
            };

            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_GetEmployeeDashboardCounts", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                conn.Open();

                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    if (reader.HasRows && reader.Read())
                    {
                        result["TotalEmployees"] = reader["TotalEmployees"] != DBNull.Value ? Convert.ToInt32(reader["TotalEmployees"]) : 0;
                        result["ActiveEmployees"] = reader["ActiveEmployees"] != DBNull.Value ? Convert.ToInt32(reader["ActiveEmployees"]) : 0;
                        result["InactiveEmployees"] = reader["InactiveEmployees"] != DBNull.Value ? Convert.ToInt32(reader["InactiveEmployees"]) : 0;
                        result["NewJoiners"] = reader["NewJoiners"] != DBNull.Value ? Convert.ToInt32(reader["NewJoiners"]) : 0;
                    }
                }
            }

            return Json(result);
        }
        #endregion

        #region Employee Details
        public IActionResult GetEmployees(int status = -1, string filter = null, string designation = null)
        {
            var employees = new List<Dictionary<string, object>>();
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("sp_GetEmployeeList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", status == -1 ? (object)DBNull.Value : status);
                    cmd.Parameters.AddWithValue("@Filter", string.IsNullOrEmpty(filter) ? (object)DBNull.Value : filter);
                    cmd.Parameters.AddWithValue("@Designation", string.IsNullOrEmpty(designation) ? (object)DBNull.Value : designation);

                    conn.Open();
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            var emp = new Dictionary<string, object>();
                            for (int i = 0; i < reader.FieldCount; i++)
                                emp[reader.GetName(i)] = reader.IsDBNull(i) ? null : reader.GetValue(i);
                            employees.Add(emp);
                        }
                    }
                }

                return Json(employees);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        #endregion

        #region Get Designation 
        [HttpGet]
        public IActionResult GetDesignations()
        {
            var designations = new List<string>();

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                using (SqlCommand cmd = new SqlCommand("SELECT DesignationName FROM Designation WHERE IsActive = 1", conn))
                {
                    conn.Open();
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            designations.Add(reader["DesignationName"].ToString());
                        }
                    }
                }

                return Json(designations);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        #endregion

    }
}
