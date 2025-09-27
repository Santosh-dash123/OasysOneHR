using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using System.Data;
using System.Data.SqlClient;

namespace OneHR.Controllers
{
    public class ContactController : BaseController
    {
        public ContactController(ILogger<BaseController> logger, IConfiguration configuration)
            : base(logger, configuration)
        {
        }
        //AUTHOR - Santosh Dash
        //Created Date - 19/08/25
        //ModifyDate- 
        //Use Case - Create Contacts

        public IActionResult Contacts()
        {
            return View();
        }

        [HttpPost]
        public IActionResult SaveContact(CRMContact data, IFormFile ContactImage)
        {
            try
            {
                string imagePath = null;

                // Handle image upload
                if (ContactImage != null && ContactImage.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                    if (!Directory.Exists(uploadDir))
                        Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid().ToString() + Path.GetExtension(ContactImage.FileName);
                    string fullPath = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        ContactImage.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                // Call Stored Procedure
                using (var conn = new SqlConnection(_connectionString))
                {
                    using (var cmd = new SqlCommand("SP_CRMContactIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : data.Id);
                        cmd.Parameters.AddWithValue("@ContactImage", (object)imagePath! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@FirstName", (object)data.FirstName! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@LastName", (object)data.LastName! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@JobTitle", (object)data.JobTitle! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CompanyId", (object)data.CompanyId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Email", (object)data.Email! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PhoneNumber", (object)data.PhoneNumber! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DateOfBirth", (object)data.DateOfBirth! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Ratings", (object)data.Ratings! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IndustryId", (object)data.IndustryId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CurrencyId", (object)data.CurrencyId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@LanguageId", (object)data.LanguageId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Address", (object)data.Address! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CountryId", (object)data.CountryId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@StateId", (object)data.StateId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CityId", (object)data.CityId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Zipcode", (object)data.Zipcode! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Facebook", (object)data.Facebook! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Twitter", (object)data.Twitter! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@LinkedIn", (object)data.LinkedIn! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Whatsapp", (object)data.Whatsapp! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Instagram", (object)data.Instagram! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Visibility", (object)data.Visibility! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Status", (object)data.Status! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Action", data.Action); 

                        conn.Open();
                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = "Contact saved successfully!" });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving contact." });
            }
        }

        [HttpGet]
        public IActionResult GetCrmContactList(int? id = null, string sortBy = null, int? status = null)
        {
            List<CRMContact> contacts = new List<CRMContact>();

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd = new SqlCommand("SP_GetCrmContactList", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", (object)id! ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object)sortBy! ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object)status! ?? DBNull.Value);

                    con.Open();
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            contacts.Add(new CRMContact
                            {
                                Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                                ContactImage = reader["ContactImage"] != DBNull.Value ? reader["ContactImage"].ToString() : string.Empty,
                                FirstName = reader["FirstName"] != DBNull.Value ? reader["FirstName"].ToString() : string.Empty,
                                LastName = reader["LastName"] != DBNull.Value ? reader["LastName"].ToString() : string.Empty,
                                Email = reader["Email"] != DBNull.Value ? reader["Email"].ToString() : string.Empty,
                                PhoneNumber = reader["PhoneNumber"] != DBNull.Value ? reader["PhoneNumber"].ToString() : string.Empty,
                                CreatedDate = reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.MinValue,
                                Visibility = reader["Visibility"] != DBNull.Value ? Convert.ToBoolean(reader["Visibility"]) : false,
                                JobTitle = reader["JobTitle"] != DBNull.Value ? reader["JobTitle"].ToString() : string.Empty,
                                CompanyId = reader["CompanyId"] != DBNull.Value ? Convert.ToInt32(reader["CompanyId"]) : 0,
                                CompanyName = reader["CompanyName"] != DBNull.Value ? reader["CompanyName"].ToString() : string.Empty,
                                DateOfBirth = reader["DateOfBirth"] != DBNull.Value ? Convert.ToDateTime(reader["DateOfBirth"]) : DateTime.MinValue,
                                Ratings = reader["Ratings"] != DBNull.Value ? Convert.ToDecimal(reader["Ratings"]) : 0,
                                IndustryId = reader["IndustryId"] != DBNull.Value ? Convert.ToInt32(reader["IndustryId"]) : 0,
                                IndustryName = reader["IndustryName"] != DBNull.Value ? reader["IndustryName"].ToString() : string.Empty,
                                CurrencyId = reader["CurrencyId"] != DBNull.Value ? Convert.ToInt32(reader["CurrencyId"]) : 0,
                                CurrencyName = reader["CurrencyName"] != DBNull.Value ? reader["CurrencyName"].ToString() : string.Empty,
                                LanguageId = reader["LanguageId"] != DBNull.Value ? Convert.ToInt32(reader["LanguageId"]) : 0,
                                LanguageName = reader["LanguageName"] != DBNull.Value ? reader["LanguageName"].ToString() : string.Empty,
                                Address = reader["Address"] != DBNull.Value ? reader["Address"].ToString() : string.Empty,
                                CountryId = reader["CountryId"] != DBNull.Value ? Convert.ToInt32(reader["CountryId"]) : 0,
                                CountryName = reader["CountryName"] != DBNull.Value ? reader["CountryName"].ToString() : string.Empty,
                                StateId = reader["StateId"] != DBNull.Value ? Convert.ToInt32(reader["StateId"]) : 0,
                                StateName = reader["StateName"] != DBNull.Value ? reader["StateName"].ToString() : string.Empty,
                                CityId = reader["CityId"] != DBNull.Value ? Convert.ToInt32(reader["CityId"]) : 0,
                                CityName = reader["CityName"] != DBNull.Value ? reader["CityName"].ToString() : string.Empty,
                                Zipcode = reader["Zipcode"] != DBNull.Value ? reader["Zipcode"].ToString() : string.Empty,
                                Facebook = reader["Facebook"] != DBNull.Value ? reader["Facebook"].ToString() : string.Empty,
                                Twitter = reader["Twitter"] != DBNull.Value ? reader["Twitter"].ToString() : string.Empty,
                                LinkedIn = reader["LinkedIn"] != DBNull.Value ? reader["LinkedIn"].ToString() : string.Empty,
                                Whatsapp = reader["Whatsapp"] != DBNull.Value ? reader["Whatsapp"].ToString() : string.Empty,
                                Instagram = reader["Instagram"] != DBNull.Value ? reader["Instagram"].ToString() : string.Empty,
                                Status = reader["Status"] != DBNull.Value ? Convert.ToBoolean(reader["Status"]) : false
                            });

                        }
                    }
                }
            }

            return Json(contacts);
        }

    }
}
