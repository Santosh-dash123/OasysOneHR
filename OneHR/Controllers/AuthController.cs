using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models.Auth;
using OneHR.Models.Common;
using System.Data;
using System.Data.SqlClient;

namespace OneHR.Controllers
{
    public class AuthController : BaseController
    {
        public AuthController(ILogger<BaseController> logger, IConfiguration configuration)
            : base(logger, configuration)
        {
        }
        [HttpGet]
        public IActionResult Login()
        {
            return View();
        }
        [HttpPost]
        public IActionResult Login(UserModel data)
        {
            UserModel user = null!;

            using (var conn = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("SP_ValidateUser", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@CompanyCode", data.CompanyCode);
                    cmd.Parameters.AddWithValue("@Email", data.Email);
                    cmd.Parameters.AddWithValue("@Password", PasswordHasher.Encode(data.Password!));

                    conn.Open();
                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            user = new UserModel
                            {
                                Id = Convert.ToInt32(reader["Id"].ToString()),
                                CompanyCode = reader["CompanyCode"].ToString(),
                                Name = reader["Name"].ToString(),
                                RoleMasterId = Convert.ToInt32(reader["RoleMasterId"])
                            };
                        }
                    }
                }
            }

            if (user != null)
            {
                HttpContext.Session.SetInt32("User_id", (int)user.Id);
                //HttpContext.Session.SetString("UserId", user.Id.ToString()!);
                HttpContext.Session.SetString("CompanyCode", user.CompanyCode!.ToString());
                HttpContext.Session.SetString("Name", user.Name!.ToString());
                HttpContext.Session.SetInt32("RoleMasterId", Convert.ToInt32(user.RoleMasterId.ToString()));

                return Json(new { success = true });
            }
            else
            {
                return Json(new { success = false, message = "Invalid credentials" });
            }
        }
        [HttpPost]
        public IActionResult VerifyUser(string companyCode, string email)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                var cmd = new SqlCommand("sp_VerifyUser", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@CompanyCode", companyCode);
                cmd.Parameters.AddWithValue("@Email", email);

                var userId = cmd.ExecuteScalar();
                if (userId != null)
                {
                    HttpContext.Session.SetInt32("ResetUserId", Convert.ToInt32(userId));
                    return Json(new { success = true });
                }
            }
            return Json(new { success = false, message = "Invalid Company Code or Email" });
        }

        [HttpPost]
        public IActionResult ResetPassword(string newPassword)
        {
            int? userId = HttpContext.Session.GetInt32("ResetUserId");
            if (userId == null)
                return Json(new { success = false, message = "Session expired. Try again." });

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                var cmd = new SqlCommand("sp_ResetPassword", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@Password", PasswordHasher.Encode(newPassword));

                int rows = cmd.ExecuteNonQuery();
                if (rows < 0)
                {
                    HttpContext.Session.Remove("ResetUserId");
                    return Json(new { success = true });
                }
            }
            return Json(new { success = false, message = "Failed to reset password" });
        }


    }
}
