using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Data;
using OneHR.Models.Projects;
using OneHR.Models.Project;

namespace OneHR.Controllers
{
    public class ProjectDetailsController : BaseController
    {
        public ProjectDetailsController(ILogger<BaseController> logger, IConfiguration configuration)
           : base(logger, configuration)
        {
        }

        public IActionResult ProjectDetails(int id)
        {
            return View();
        }
        [HttpGet]
        public JsonResult GetProjectDetails(int id)
        {
            object project = null;

            using (var con = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("SP_GetProjectDetails", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ProjectId", id);

                    con.Open();
                    using (var dr = cmd.ExecuteReader())
                    {
                        if (dr.Read())
                        {
                            project = new
                            {
                                ProjectId = dr["ProjectId"] != DBNull.Value ? Convert.ToInt32(dr["ProjectId"]) : 0,
                                ProjectName = dr["ProjectName"]?.ToString(),
                                ProjectImage = dr["ProjectImage"]?.ToString(),
                                ProjectTotalCost = dr["ProjectTotalCost"] != DBNull.Value ? Convert.ToInt32(dr["ProjectTotalCost"]) : (int?)null,
                                PriceType = dr["PriceType"]?.ToString(),
                                StartDate = dr["StartDate"] != DBNull.Value ? Convert.ToDateTime(dr["StartDate"]) : (DateTime?)null,
                                DueDate = dr["DueDate"] != DBNull.Value ? Convert.ToDateTime(dr["DueDate"]) : (DateTime?)null,
                                CreatedDate = dr["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(dr["CreatedDate"]) : (DateTime?)null,
                                Description = dr["Description"]?.ToString(),
                                UploadFiles = dr["UploadFiles"]?.ToString(),
                                IsActive = dr["IsActive"] != DBNull.Value && Convert.ToBoolean(dr["IsActive"]),
                                Status = dr["StatusName"]?.ToString(),
                                Teams = dr["Teams"]?.ToString(),
                                Leads = dr["Leads"]?.ToString(),
                                Manager = dr["Manager"]?.ToString(),
                                Tags = dr["Tags"]?.ToString(),
                                TotalTasks = dr["TotalTasks"],
                                CompletedTasks = dr["CompletedTasks"],
                                CompletionPercent = dr["CompletionPercent"],
                                ClientName = dr["ClientName"]?.ToString(),
                                PriorityName = dr["PriorityName"]?.ToString(),
                                CreatedByName = dr["CreatedByName"]?.ToString(),
                                TeamMembersDetails = dr["TeamMembersDetails"]?.ToString(),
                                LeadDetails = dr["LeadDetails"]?.ToString(),
                                ManagerDetails = dr["ManagerDetails"]?.ToString(),
                                TagName= dr["TagNames"]?.ToString(),               
                            };
                        }
                    }
                }
            }

            return Json(project);
        }

        public IActionResult GetTasksByProject(int projectId)
        {
            var tasks = new List<object>();
            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetTaskListByProjectDetailsId", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ProjectId", projectId);

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            tasks.Add(new
                            {
                                TaskId = reader["TaskId"],
                                ProjectId = reader["ProjectId"],
                                Title = reader["Title"],
                                DueDate = reader["DueDate"],
                                StatusId = reader["StatusId"],
                                PriorityId = reader["PriorityId"],
                                Description = reader["Description"],
                                Visibility = reader["Visibility"],
                                Progress = reader["Progress"],
                                CreatedDate = reader["CreatedDate"],
                                IsActive = reader["IsActive"],
                                Filecount = reader["TaskFileCount"],
                                AssignedToTeams = reader["AssignedTo"],
                                Tags = reader["TagsName"]
                            });
                        }
                    }
                }
            }
            return Json(tasks);
        }

    }
}
