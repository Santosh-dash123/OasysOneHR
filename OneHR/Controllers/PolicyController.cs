using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using Microsoft.Extensions.Configuration;
using System.Data.SqlClient;
using OneHR.Models.Data;
using System;
using System.Diagnostics;
namespace OneHR.Controllers
{
    public class PolicyController : BaseController
    {
        public PolicyController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        }
        public IActionResult Policy()
        {
            return View();
        }
        [HttpGet]
        public IActionResult GetPolicyList(DateTime? fromDate, DateTime? toDate, int? departmentId, bool? status, string sortBy)
        {
            var policies = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetPolicyList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)departmentId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            policies.Add(new
                            {
                                Id = reader["Id"],
                                PolicyName = reader["PolicyName"]?.ToString(),
                                DepartmentId = reader["DepartmentId"],      
                                DepartmentName = reader["DepartmentName"]?.ToString(),
                                Description = reader["Description"]?.ToString(),
                                Image = reader["Image"]?.ToString(),        
                                IsActive = reader["IsActive"],
                                CreatedOn = reader["CreatedOn"],            
                                CreatedDateFormat = reader["CreatedDateFormat"]?.ToString()
                            });
                        }
                    }
                }
            }

            return Json(policies);
        }

        [HttpPost]
        public IActionResult PolicyIUD([FromForm] string action, [FromForm] Policy model, IFormFile? file)
        {
            try
            {
                string? dbPath = model.Image; // existing image from hidden input

                // Handle file upload if new file is provided
                if (file != null && file.Length > 0)
                {
                    var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/policy");
                    Directory.CreateDirectory(uploadsFolder);

                    var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(uploadsFolder, fileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                        file.CopyTo(stream);

                    dbPath = "/uploads/policy/" + fileName;
                }

                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();
                    using (var cmd = new SqlCommand("SP_PolicyIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@Action", action.ToUpper());
                        cmd.Parameters.AddWithValue("@Id", (object?)model.Id ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PolicyName", (object?)model.PolicyName ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@AppraisalDate", (object?)model.AppraisalDate ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DepartmentId", (object?)model.DepartmentId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Description", (object?)model.Description ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Image", (object?)dbPath ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsActive", (object?)model.IsActive ?? true);
                        cmd.Parameters.AddWithValue("@CompanyCode", (object?)model.CompanyCode ?? DBNull.Value);

                        if (action.ToUpper() == "INSERT")
                            cmd.Parameters.AddWithValue("@CreatedBy", "Admin");
                        else if (action.ToUpper() == "UPDATE" || action.ToUpper() == "DELETE")
                            cmd.Parameters.AddWithValue("@ModifiedBy", "Admin");

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = $"{action} successful!" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = $"Error during {action}", error = ex.Message });
            }
        }

        [HttpGet]
        public IActionResult GetPolicyById(int id)
        {
            object policy = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetPolicyById", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@PolicyId", id);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            policy = new
                            {
                                Id = reader["Id"],
                                PolicyName = reader["PolicyName"].ToString(),
                                AppraisalDate = reader["AppraisalDate"] != DBNull.Value
                                                ? Convert.ToDateTime(reader["AppraisalDate"])
                                                : (DateTime?)null,
                                AppraisalDateFormat = reader["AppraisalDateFormat"].ToString(),
                                DepartmentId = reader["DepartmentId"],
                                DepartmentName = reader["DepartmentName"].ToString(),
                                Description = reader["Description"].ToString(),
                                Image = reader["Image"].ToString(),
                                IsActive = reader["IsActive"],
                                CreatedOn = reader["CreatedOn"],
                                CreatedOnFormat = reader["CreatedOnFormat"].ToString()
                            };
                        }
                    }
                }
            }

            return Json(policy);
        }


    }
}
