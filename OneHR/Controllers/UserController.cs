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
    public class UserController : BaseController
    {
        public UserController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        }
        #region User
        public IActionResult User()
        {
            return View();
        }

        [HttpPost]
        public IActionResult UserIUD([FromForm] string action, [FromForm] UserTbl model)
        {
            try
            {
                string? dbPath = model.UserProfile; // existing image from hidden input

                //  if new file uploaded, replace dbPath
                if (model.Files != null && model.Files.Count > 0)
                {
                    var file = model.Files[0];
                    if (file.Length > 0)
                    {
                        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/user");
                        Directory.CreateDirectory(uploadsFolder);

                        var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                        var filePath = Path.Combine(uploadsFolder, fileName);

                        using (var stream = new FileStream(filePath, FileMode.Create))
                            file.CopyTo(stream);

                        dbPath = "/uploads/user/" + fileName;
                    }
                }


                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();
                    using (var cmd = new SqlCommand("SP_UserIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@Action", action.ToUpper());
                        cmd.Parameters.AddWithValue("@Id", (object?)model.Id ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@FirstName", (object?)model.FirstName ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@LastName", (object?)model.LastName ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Username", (object?)model.Username ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Email", (object?)model.Email ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@UserProfile", (object?)dbPath ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Password", (object?)model.Password ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PhoneNo", (object?)model.PhoneNo ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@RoleId", (object?)model.RoleId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsActive", (object?)model.IsActive ?? true);

                        if (action.ToUpper() == "INSERT")
                        {
                            cmd.Parameters.AddWithValue("@CreatedBy", "Admin");
                            cmd.Parameters.AddWithValue("@CreatedDate", DateTime.Now);
                        }
                        else if (action.ToUpper() == "UPDATE")
                        {
                            cmd.Parameters.AddWithValue("@ModifiedBy", "Admin");
                            cmd.Parameters.AddWithValue("@ModifiedDate", DateTime.Now);
                        }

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
        public IActionResult GetUserList(DateTime? fromDate, DateTime? toDate, int? role, bool? status, string sortBy)
        {
            var users = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetUserMasterList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@RoleId", (object?)role ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            users.Add(new
                            {
                                Id = reader["Id"],
                                FullName = reader["FullName"].ToString(),
                                Username = reader["Username"].ToString(),
                                Email = reader["Email"].ToString(),
                                UserProfile = reader["UserProfile"].ToString(),
                                PhoneNo = reader["PhoneNo"].ToString(),
                                RoleName = reader["RoleName"].ToString(),
                                RoleId = reader["RoleId"],
                                IsActive = reader["IsActive"],
                                CreatedDate = reader["CreatedDate"],
                                CreatedDateFormat = reader["CreatedDateFormat"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(users);
        }

        [HttpGet]
        public IActionResult GetUserById(int id)
        {
            object user = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetUserById", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@UserId", id);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            user = new
                            {
                                Id = reader["Id"],
                                FirstName = reader["FirstName"].ToString(),
                                LastName = reader["LastName"].ToString(),
                                Username = reader["Username"].ToString(),
                                Email = reader["Email"].ToString(),
                                UserProfile= reader["UserProfile"].ToString(),
                                PhoneNo = reader["PhoneNo"].ToString(),
                                RoleId = reader["RoleId"],
                                RoleName = reader["RoleName"].ToString(),
                                IsActive = reader["IsActive"],
                                CreatedDate = reader["CreatedDate"],
                                CreatedDateFormat = reader["CreatedDateFormat"].ToString()
                            };
                        }
                    }
                }
            }

            return Json(user);
        }

        #endregion

        #region User Report 
        public IActionResult UserReport() 
        {
            return View();
        }
        [HttpGet]
        public IActionResult GetUserSummary()
        {
            object summary = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetUserSummary", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            summary = new
                            {
                                TotalUsers = Convert.ToInt32(reader["TotalUsers"]),
                                TotalUsersPercentageChange = Convert.ToDecimal(reader["TotalUsersPercentageChange"]),
                                ActiveUsers = Convert.ToInt32(reader["ActiveUsers"]),
                                ActiveUsersPercentageChange = Convert.ToDecimal(reader["ActiveUsersPercentageChange"]),
                                InactiveUsers = Convert.ToInt32(reader["InactiveUsers"]),
                                InactiveUsersPercentageChange = Convert.ToDecimal(reader["InactiveUsersPercentageChange"]),
                                NewUsers = Convert.ToInt32(reader["NewUsers"]),
                                NewUsersPercentageChange = Convert.ToDecimal(reader["NewUsersPercentageChange"])
                            };
                        }
                    }
                }
            }

            return Json(summary);
        }

        [HttpGet]
        public IActionResult GetUserChart(int year)
        {
            var chart = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetUserSummary", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Year", year);

                    using (var reader = cmd.ExecuteReader())
                    {
                        // Skip first result set (summary)
                        while (reader.Read()) { }

                        if (reader.NextResult())
                        {
                            while (reader.Read())
                            {
                                chart.Add(new
                                {
                                    Month = reader["MonthName"].ToString(),
                                    ActiveUsers = Convert.ToInt32(reader["ActiveUsers"]),
                                    InactiveUsers = Convert.ToInt32(reader["InactiveUsers"])
                                });
                            }
                        }
                    }
                }
            }

            return Json(chart);
        }

        #endregion

    }
}
