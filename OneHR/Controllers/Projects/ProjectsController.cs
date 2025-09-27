using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using OneHR.Models.Projects;
using System.Data;
using System.Data.SqlClient;
using static OneHR.Models.Master.Master;
namespace OneHR.Controllers.Projects
{
    public class ProjectsController : BaseController
    {
        public ProjectsController(ILogger<BaseController> logger, IConfiguration configuration)
            : base(logger, configuration)
        {
        }
        public IActionResult Projects()
        {
            return View();
        }

        [HttpPost]
        public IActionResult SaveProject(Projectmodel data, IFormFile ProjectImage, IFormFile UploadFiles)
        {
            try
            {
                string imagePath = null!;
                string filePath = null!;

                // Save Project Image
                if (ProjectImage != null && ProjectImage.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads");
                    Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid() + Path.GetExtension(ProjectImage.FileName);
                    var path = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(path, FileMode.Create))
                    {
                        ProjectImage.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                // Save Attachment
                if (UploadFiles != null && UploadFiles.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads");
                    Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid() + Path.GetExtension(UploadFiles.FileName);
                    var path = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(path, FileMode.Create))
                    {
                        UploadFiles.CopyTo(stream);
                    }

                    filePath = "/uploads/" + fileName;
                }

                using (var conn = new SqlConnection(_connectionString))
                {
                    using (var cmd = new SqlCommand("SP_PROJECTMstIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        // Basic Info
                        cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : (object)data.Id!);
                        cmd.Parameters.AddWithValue("@Name", (object)data.ProjectName! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ProjectImage", (object?)imagePath ?? (object?)data.ProjectImage ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ClientId", (object)data.ClientId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@StartDate", (object)data.StartDate! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@EndDate", (object)data.EndDate! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PriorityId", (object)data.PriorityId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ProjectValue", (object)data.ProjectValue! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PriceType", (object)data.PriceType! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Description", (object)data.Description! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@UploadFiles", (object?)filePath ?? (object?)data.UploadFiles ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsActive", data.IsActive);
                        // Members Tab
                    
                        cmd.Parameters.AddWithValue("@Teams", (object)data.Teams! ?? DBNull.Value); 
                        cmd.Parameters.AddWithValue("@Leads", (object)data.Leads! ?? DBNull.Value); 
                        cmd.Parameters.AddWithValue("@Manager", (object)data.Manager! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Tags", (object)data.Tags! ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@Status", (object)data.Status ?? DBNull.Value);  
                        cmd.Parameters.AddWithValue("@Action", data.Action);

                        conn.Open();
                        cmd.ExecuteNonQuery();
                    }
                }

                // Return message same as SaveDeal
                if (data.Action == "INSERT")
                {
                    return Json(new { success = true, message = "Project Saved successfully!" });
                }
                else if (data.Action == "UPDATE")
                {
                    return Json(new { success = true, message = "Project Updated successfully!" });
                }
                else if (data.Action == "DELETE")
                {
                    return Json(new { success = true, message = "Project Deleted successfully!" });
                }

                //  Default return if action is invalid
                return Json(new { success = false, message = "Invalid action." });

            }
            catch (Exception ex)
            {
                // log exception if you want
                return Json(new { success = false, message = "Error while saving project." });
            }
        }

        ///Project List
        [HttpGet]
        public IActionResult GetProjectList(int? id = null, string sortBy = null, int? status = null)
        {
            List<object> projects = new List<object>();

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd = new SqlCommand("SP_GetProjectList", con))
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
                            projects.Add(new 
                            {
                                Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                                ProjectName = reader["ProjectName"] != DBNull.Value ? reader["ProjectName"].ToString() : string.Empty,
                                ProjectImage = reader["ProjectImage"] != DBNull.Value ? reader["ProjectImage"].ToString() : string.Empty,
                                ClientId = reader["ClientId"] != DBNull.Value ? Convert.ToInt32(reader["ClientId"]) : 0,
                                ClientName = reader["ClientName"]?.ToString(),
                                ClientContact = reader["ClientContact"]?.ToString(),
                                Description = reader["Description"] != DBNull.Value ? reader["Description"].ToString() : string.Empty,
                                StartDate = reader["StartDate"] != DBNull.Value ? Convert.ToDateTime(reader["StartDate"]) : (DateTime?)null,
                                EndDate = reader["EndDate"] != DBNull.Value ? Convert.ToDateTime(reader["EndDate"]) : (DateTime?)null,
                                PriorityId = reader["PriorityId"] != DBNull.Value ? Convert.ToInt32(reader["PriorityId"]) : (int?)null,
                                PriorityName = reader["PriorityName"]?.ToString(),
                                ProjectValue = reader["ProjectValue"] != DBNull.Value ? Convert.ToInt32(reader["ProjectValue"]) : (int?)null,
                                PriceType = reader["PriceType"] != DBNull.Value ? reader["PriceType"].ToString() : string.Empty,
                                UploadFiles = reader["UploadFiles"] != DBNull.Value ? reader["UploadFiles"].ToString() : string.Empty,
                                IsActive = reader["IsActive"] != DBNull.Value ? Convert.ToBoolean(reader["IsActive"]) : false,
                                CreatedDate = reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : (DateTime?)null,
                                Status = reader["StatusId"],
                                LeadName = reader["LeadName"],
                                LeadImg = reader["LeadImage"],
                                AssignedTo = reader["AssignedTo"],
                                Tags = reader["Tags"]?.ToString(),
                                Leads = reader["Leads"]?.ToString(),
                                Manager = reader["Manager"]?.ToString(),
                                Teams = reader["Teams"]?.ToString(),
                            });
                        }
                    }
                }
            }

            return Json(projects);
        }

    }
}
