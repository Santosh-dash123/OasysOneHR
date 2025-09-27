using Microsoft.AspNetCore.Mvc;
using OneHR.Models.SuperAdmin;
using System.Data;
using System.Data.SqlClient;

namespace OneHR.Controllers
{
    public class SuperAdminController : BaseController
    {
        public SuperAdminController(ILogger<BaseController> logger, IConfiguration configuration)
           : base(logger, configuration)
        {
        }

        //AUTHOR - Santosh Dash
        //This method is used to render the AddSuperAdmin view
        [HttpGet]
        public IActionResult AddSuperAdmin()
        {
            return View();
        }

        [HttpPost]
        public IActionResult CreateUser(Users data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    using (var cmd = new SqlCommand("SP_UsersIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : (object)data.Id);
                        cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@RoleMasterId", (object?)data.RoleMasterId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DepartmentId", (object?)data.DepartmentId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Name", (object?)data.Name ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Email", (object?)data.Email ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Password", (object?)data.Password ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsRemember", (object?)data.IsRemember ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsAvailable", (object?)data.IsAvailable ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsActive", data.IsActive);
                        cmd.Parameters.AddWithValue("@Action", data.Action);

                        conn.Open();
                        cmd.ExecuteNonQuery();
                    }
                }

                string msg = data.Action switch
                {
                    "INSERT" => "User created successfully!",
                    "UPDATE" => "User updated successfully!",
                    "DELETE" => "User deleted successfully!",
                    _ => "Operation completed successfully!"
                };

                return Json(new { success = true, message = msg });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving user." });
            }
        }
        [HttpGet]
        public IActionResult GetUsers(int? id = null, string? companyCode = null, string? status = null)
        {
            List<Users> users = new List<Users>();

            using (var conn = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("SP_GetUsers", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", (object?)id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)companyCode ?? DBNull.Value);
                    if(status != null)
                    {
                        cmd.Parameters.AddWithValue("@Status", status == "Active" ? true : false);
                    }
                    else
                    {
                        cmd.Parameters.AddWithValue("@Status", DBNull.Value);
                    }

                    conn.Open();
                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            users.Add(new Users
                            {
                                Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                                CompanyCode = reader["CompanyCode"]?.ToString(),
                                RoleMasterId = reader["RoleMasterId"] != DBNull.Value ? Convert.ToInt32(reader["RoleMasterId"]) : null,
                                RoleName = reader["RoleName"]?.ToString(),
                                DepartmentId = reader["DepartmentId"] != DBNull.Value ? Convert.ToInt32(reader["DepartmentId"]) : null,
                                DepartmentName = reader["DepartmentName"]?.ToString(),
                                Name = reader["Name"]?.ToString(),
                                Email = reader["Email"]?.ToString(),
                                Password = reader["Password"]?.ToString(),
                                IsRemember = reader["IsRemember"] != DBNull.Value && Convert.ToBoolean(reader["IsRemember"]),
                                CreatedDate = reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.MinValue,
                                IsAvailable = reader["IsAvailable"] != DBNull.Value ? Convert.ToBoolean(reader["IsAvailable"]) : null,
                                IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"])
                            });
                        }
                    }
                }
            }

            return Json(users);
        }

    }
}
