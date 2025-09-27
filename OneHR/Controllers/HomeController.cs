using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System.Net.Sockets;
using System.Runtime.Intrinsics.X86;
using OneHR.Models.Clients;

namespace OneHR.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly string _connectionString;

    public HomeController(ILogger<HomeController> logger, IConfiguration configuration)
    {
        _logger = logger;
        _connectionString = configuration.GetConnectionString("HRConnection");
    }



    //AUTHOR - Pritismita NAyak
    //Created Date - 18/07/25
    //ModifyDate- 
    //Use Case - Create Clients

    public IActionResult Index()
    {
        return View();
    }


    [HttpPost]
    public IActionResult Index(IFormCollection form, IFormFile CompanyLogo)
    {

        try
        {
            string logoPath = null;
            if (CompanyLogo != null && CompanyLogo.Length > 0)
            {
                string uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                string uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(CompanyLogo.FileName);
                string filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    CompanyLogo.CopyTo(stream);
                }

                logoPath = "/uploads/" + uniqueFileName;
            }
            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_InsertAddClient", conn))
            {
                conn.Open();
                cmd.CommandType = CommandType.StoredProcedure;

                var addClient = new Clients.AddClient
                {
                    FirstName = form["FirstName"].ToString(),
                    LastName = form["LastName"].ToString(),
                    PhoneNumber = form["PhoneNumber"].ToString(),
                    EmailId = form["EmailId"].ToString(),
                    YearOfEstablishment = form["YearOfEstablishment"].ToString(),
                    PANCARD = form["PANCARD"].ToString(),
                    GSTNO = form["GSTNO"].ToString(),
                    CompanyLogo = logoPath ?? (object)DBNull.Value,
                    CompanyName = form["CompanyName"].ToString(),
                    Password = form["Password"].ToString(),
                    CreatedBy = "System",

                    IsActive = true
                };

                cmd.Parameters.AddWithValue("@FirstName", addClient.FirstName);
                cmd.Parameters.AddWithValue("@LastName", addClient.LastName);
                cmd.Parameters.AddWithValue("@PhoneNumber", addClient.PhoneNumber);
                cmd.Parameters.AddWithValue("@EmailId", addClient.EmailId);
                cmd.Parameters.AddWithValue("@YearOfEstablishment", addClient.YearOfEstablishment);
                cmd.Parameters.AddWithValue("@PANCARD", addClient.PANCARD);
                cmd.Parameters.AddWithValue("@GSTNO", addClient.GSTNO);
                cmd.Parameters.AddWithValue("@CompanyLogo", addClient.CompanyLogo ?? (object)DBNull.Value);
                cmd.Parameters.AddWithValue("@CompanyName", addClient.CompanyName);
                cmd.Parameters.AddWithValue("@Password", addClient.Password);
                cmd.Parameters.AddWithValue("@CreatedBy", addClient.CreatedBy);
                cmd.Parameters.AddWithValue("@IsActive", addClient.IsActive);

                var newId = cmd.ExecuteScalar();
                ViewBag.Message = $"Client inserted with ID: {newId}";
            }


        }
        catch (Exception ex)
        {
            LogReport.LogException(ex);
            return RedirectToAction("CustomError", "Home", new { errorId = Guid.NewGuid() });
        }

        return View();
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }

    //AUTHOR - Pritismita NAyak
    //Created Date - 18/07/25
    //ModifyDate- 
    //Use Case - Create Clients

    #region Client Details 
    [HttpGet]
    public IActionResult GetClients(int status = -1, string filter = null)
    {
        var clients = new List<Dictionary<string, object>>();

        try
        {
            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("ClientDetails", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@Status", status == -1 ? (object)DBNull.Value : status);
                cmd.Parameters.AddWithValue("@Filter", string.IsNullOrEmpty(filter) ? (object)DBNull.Value : filter);

                conn.Open();

                using (SqlDataReader reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        var client = new Dictionary<string, object>();
                        for (int i = 0; i < reader.FieldCount; i++)
                        {
                            client[reader.GetName(i)] = reader.IsDBNull(i) ? null : reader.GetValue(i);
                        }
                        clients.Add(client);
                    }
                }
            }

            return Json(clients);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
    #endregion

    //AUTHOR - Pritismita NAyak
    //Created Date - 22/07/25
    //ModifyDate- 
    //Use Case - Create Clients

    #region bind client details in modal before update
    [HttpGet]
    public JsonResult GetClientById(int id)
    {
        var client = new Dictionary<string, object>();

        using (SqlConnection conn = new SqlConnection(_connectionString))
        {
            string query = "SELECT * FROM Clients WHERE UserId = @UserId";
            SqlCommand cmd = new SqlCommand(query, conn);
            cmd.Parameters.AddWithValue("@UserId", id);

            conn.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            if (reader.Read())
            {
                client["UserId"] = reader["UserId"];
                client["FirstName"] = reader["FirstName"];
                client["LastName"] = reader["LastName"];
                client["EmailId"] = reader["EmailId"];
                client["PhoneNumber"] = reader["PhoneNumber"];
                client["PANCARD"] = reader["PANCARD"];
                client["CompanyName"] = reader["CompanyName"];
                client["YearOfEstablishment"] = reader["YearOfEstablishment"];
                client["GSTNO"] = reader["GSTNO"];
                client["CompanyLogo"] = reader["CompanyLogo"]?.ToString();
            }
        }

        return Json(client);
    }
    #endregion

    #region Update Client
    [HttpPost]
    public JsonResult UpdateClient()
    {
        try
        {
            var request = HttpContext.Request.Form;
            var files = HttpContext.Request.Form.Files;
            string filePath = null;
            if (files.Count > 0)
            {
                var file = files[0];
                if (file.Length > 0)
                {
                    var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "Uploads", "Logos");
                    if (!Directory.Exists(uploadsFolder))
                        Directory.CreateDirectory(uploadsFolder);

                    var uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                    var fullPath = Path.Combine(uploadsFolder, uniqueFileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        file.CopyTo(stream);
                    }

                    filePath = "/Uploads/Logos/" + uniqueFileName;
                }
            }

            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_UpdateAddClient", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", Convert.ToInt32(request["UserId"].ToString()));
                cmd.Parameters.AddWithValue("@FirstName", request["FirstName"].ToString());
                cmd.Parameters.AddWithValue("@LastName", request["LastName"].ToString());
                cmd.Parameters.AddWithValue("@PhoneNumber", request["PhoneNumber"].ToString());
                cmd.Parameters.AddWithValue("@EmailId", request["EmailId"].ToString());
                cmd.Parameters.AddWithValue("@CompanyName", request["CompanyName"].ToString());
                cmd.Parameters.AddWithValue("@PANCARD", request["PANCARD"].ToString());
                cmd.Parameters.AddWithValue("@YearOfEstablishment", request["YearOfEstablishment"].ToString());
                cmd.Parameters.AddWithValue("@GSTNO", request["GSTNO"].ToString());
                var logoPath = filePath ?? request["ExistingLogo"];
                //cmd.Parameters.AddWithValue("@CompanyLogo", logoPath);
                cmd.Parameters.AddWithValue("@CompanyLogo", string.IsNullOrEmpty(logoPath) ? (object)DBNull.Value : logoPath);
                cmd.Parameters.AddWithValue("@ModifiedOn", DateTime.Now);
                cmd.Parameters.AddWithValue("@ModifiedBy", "System");
                cmd.Parameters.AddWithValue("@IsActive", true);

                conn.Open();
                int rows = cmd.ExecuteNonQuery();
                return Json(new { success = rows > 0 });
            }
        }
        catch (Exception ex)
        {
            return Json(new { success = false, message = ex.Message });
        }
    }
    #endregion

    //AUTHOR - Pritismita NAyak
    //Created Date - 22/07/25
    //ModifyDate- 

    //Use Case - Create Clients

    #region Delete Client
    [HttpPost]
    public JsonResult DeleteClient(int userId)
    {
        try
        {
            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand("sp_DeleteAddClient", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@UserId", userId); // ✅ Only this is needed now

                conn.Open();
                cmd.ExecuteNonQuery();
            }

            return Json(new { success = true });
        }
        catch (Exception ex)
        {
            return Json(new { success = false, message = ex.Message });
        }
    }
    #endregion
    //AUTHOR - Pritismita NAyak
    //Created Date - 21/07/25
    //ModifyDate- 
    //Use Case - Create Clients

    #region no of  client show in dashboard
    public JsonResult GetClientCounts()
    {
        var result = new Dictionary<string, int>();

        using (SqlConnection conn = new SqlConnection(_connectionString))
        using (SqlCommand cmd = new SqlCommand("sp_GetClientDashboardCounts", conn))
        {
            cmd.CommandType = CommandType.StoredProcedure;
            conn.Open();

            using (SqlDataReader reader = cmd.ExecuteReader())
            {
                if (reader.Read())
                {
                    result["TotalClients"] = Convert.ToInt32(reader["TotalClients"]);
                    result["ActiveClients"] = Convert.ToInt32(reader["ActiveClients"]);
                    result["InactiveClients"] = Convert.ToInt32(reader["InactiveClients"]);
                    result["NewClients"] = Convert.ToInt32(reader["NewClients"]);
                }
            }
        }

        return Json(result);
    }
    #endregion


    #region Custom Error 

    public IActionResult CustomError(Guid errorId)
    {
        // Optionally retrieve error details using errorId from your log storage
        ViewBag.ErrorMessage = "An unexpected error occurred. Please contact support.";
        return View();
    }

    #endregion


}
