using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.Data.SqlClient;
using OneHR.Models;
using OneHR.Models.Data;
using static OneHR.Models.Master.Master;
using System;
using System.Diagnostics;

namespace OneHR.Controllers
{
    public class TaskController : BaseController
    {
        public TaskController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        }
        public IActionResult Index()
        {
            return View();
        }
        #region Task
        public IActionResult Task()
        {
            return View();
        }
        [HttpPost]
        public IActionResult AddTask(TaskMst model)
        {
            try
            {
                int taskId = 0;

                
                // ✅ Use _connectionString from BaseController
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    // Insert Task
                    using (var cmd = new SqlCommand("SP_InsertTask", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Action", "INSERT");
                        cmd.Parameters.AddWithValue("@Title", (object)model.Title ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DueDate", (object)model.DueDate ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ProjectId", (object)model.ProjectId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@TeamMembers", (object)model.TeamMembers ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Tags", (object)model.Tags ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@StatusId", (object)model.StatusId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PriorityId", (object)model.PriorityId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Visibility", (object)model.Visibility ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Progress", (object)model.Progress ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Description", (object)model.Description ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CreatedDate", DateTime.Now);
                        cmd.Parameters.AddWithValue("@IsActive", true);

                        // OUTPUT param
                        SqlParameter outputId = new SqlParameter("@TaskId", SqlDbType.Int)
                        {
                            Direction = ParameterDirection.Output
                        };
                        cmd.Parameters.Add(outputId);

                        cmd.ExecuteNonQuery();
                        taskId = (int)outputId.Value;
                    }

                    // Save Task Images
                    if (model.Files != null && model.Files.Count > 0)
                    {
                        foreach (var file in model.Files)
                        {
                            string fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                            string folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/tasks");

                            if (!Directory.Exists(folderPath))
                                Directory.CreateDirectory(folderPath);

                            string filePath = Path.Combine(folderPath, fileName);

                            // Save physical file
                            using (var stream = new FileStream(filePath, FileMode.Create))
                            {
                                file.CopyTo(stream);
                            }
                            string dbPath = "/uploads/tasks/" + fileName;

                            // Insert into DB
                            using (var cmdImg = new SqlCommand("SP_InsertTaskImage", conn))
                            {
                                cmdImg.CommandType = CommandType.StoredProcedure;
                                cmdImg.Parameters.AddWithValue("@TaskId", taskId);
                                cmdImg.Parameters.AddWithValue("@TaskImageName", dbPath);
                                cmdImg.Parameters.AddWithValue("@CreatedDate", DateTime.Now);
                                cmdImg.Parameters.AddWithValue("@IsActive", true);

                                cmdImg.ExecuteNonQuery();
                            }
                        }
                    }
                }

                return Json(new { success = true, message = "Task saved successfully!", taskId = taskId });
            }
            catch (Exception ex)
            {
                // You can log ex here
                return Json(new { success = false, message = "Error while saving task.", error = ex.Message });
            }
        }


        [HttpPost]
        public IActionResult UpdateTask(TaskMst model)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    using (var cmd = new SqlCommand("SP_InsertTask", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Action", "UPDATE");
                        cmd.Parameters.AddWithValue("@TaskId", model.TaskId);  // required for update
                        cmd.Parameters.AddWithValue("@Title", (object)model.Title ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DueDate", (object)model.DueDate ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ProjectId", (object)model.ProjectId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@TeamMembers", (object)model.TeamMembers ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Tags", (object)model.Tags ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@StatusId", (object)model.StatusId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PriorityId", (object)model.PriorityId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Visibility", (object)model.Visibility ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Progress", (object)model.Progress ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Description", (object)model.Description ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CreatedDate", DateTime.Now);
                        cmd.Parameters.AddWithValue("@IsActive", true);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = "Task updated successfully!" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error updating task.", error = ex.Message });
            }
        }
        [HttpPost]
        public IActionResult MarkAllCompleted(int projectId, int priorityId)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    using (var cmd = new SqlCommand("SP_InsertTask", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@Action", "MARK_ALL");
                        cmd.Parameters.AddWithValue("@ProjectId", projectId);
                        cmd.Parameters.AddWithValue("@PriorityId", priorityId);

                        // TaskId is OUTPUT but not needed here, still declare
                        var taskIdParam = new SqlParameter("@TaskId", SqlDbType.Int)
                        {
                            Direction = ParameterDirection.Output
                        };
                        cmd.Parameters.Add(taskIdParam);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = "Tasks updated to Completed!" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error updating tasks.", error = ex.Message });
            }
        }

        [HttpPost]
        public IActionResult DeleteTask(int taskId)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    using (var cmd = new SqlCommand("SP_InsertTask", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Action", "DELETE");
                        cmd.Parameters.AddWithValue("@TaskId", taskId);

                        cmd.ExecuteNonQuery();
                    }
                }

                return Json(new { success = true, message = "Task deleted successfully!" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error deleting task.", error = ex.Message });
            }
        }


        [HttpGet]
        public IActionResult GetProjects()
        {
            List<object> projects = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetProjectListWithTaskCount", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            projects.Add(new
                            {
                                ProjectId = reader["ProjectId"],
                                ProjectName = reader["ProjectName"],
                                ProjectImage = reader["ProjectImage"],
                                StartDate = reader["StartDate"],
                                EndDate = reader["EndDate"],
                                TotalHours = reader["TotalHours"],
                                ProjectValue = reader["ProjectValue"],
                                PriorityId = reader["PriorityId"],
                                Status = reader["Status"],
                                LeadName = reader["LeadName"],
                                LeadImg= reader["LeadImage"],
                                TotalTasks = reader["TotalTasks"],
                                CompletedTasks = reader["CompletedTasks"],
                                CompletionPercent = reader["CompletionPercent"]
                            });
                        }
                    }
                }
            }

            
            return Json(projects);
        }


        [HttpGet]
        public IActionResult GetTasksByProject(int projectId, DateTime? dueDate, string tagName, string sortBy = "Created Date")
        {
            var tasks = new List<object>();
            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetTaskListByProjectId", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ProjectId", projectId);
                    cmd.Parameters.AddWithValue("@DueDate", (object)dueDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TagName", string.IsNullOrEmpty(tagName) ? (object)DBNull.Value : tagName);
                    cmd.Parameters.AddWithValue("@SortBy", string.IsNullOrEmpty(sortBy) ? "CreatedDate" : sortBy);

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
                                DueDateFormat = reader["DueDateFormatted"],
                                StatusId = reader["StatusId"],
                                PriorityId = reader["PriorityId"],
                                Description = reader["Description"],
                                Visibility = reader["Visibility"],
                                Progress = reader["Progress"],
                                CreatedDate = reader["CreatedDate"],
                                IsActive = reader["IsActive"],
                                Filecount = reader["TaskFileCount"],
                                AssignedTo = reader["AssignedTo"],
                                Tags = reader["TagsName"]
                            });
                        }
                    }
                }
            }
            return Json(tasks);
        }



        [HttpGet]
        public IActionResult GetTaskById(int taskId)
        {
            object taskDetails = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("SP_GetTaskByTaskId", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@TaskId", taskId);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            taskDetails = new
                            {
                                TaskId = reader["TaskId"],
                                ProjectId = reader["ProjectId"],
                                Title = reader["Title"].ToString(),
                                DueDate = reader["DueDate"].ToString(),
                                StatusId = reader["StatusId"],
                                StatusName = reader["StatusName"].ToString(),
                                PriorityId = reader["PriorityId"],
                                PriorityName= reader["Name"].ToString(),
                                Description = reader["Description"].ToString(),
                                Visibility = reader["Visibility"].ToString(),
                                Progress = reader["Progress"],
                                CreatedDate = reader["CreatedDate"].ToString(),
                                IsActive = reader["IsActive"],
                                AssignedTo = reader["AssignedTo"].ToString(),
                                Tags = reader["TagsName"].ToString(),
                                TeamMemberId = reader["TeamMemberIds"],
                                TagId = reader["TagIds"]

                            };
                        }
                    }
                }
            }

            return Json(taskDetails);
        }


        [HttpGet]
        public IActionResult GetTaskDeatilsById(int taskId)
        {
            object taskDetails = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("SP_GetTaskDetailsByTaskId", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@TaskId", taskId);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            taskDetails = new
                            {
                                TaskId = reader["TaskId"],
                                ProjectId = reader["ProjectId"],
                                Title = reader["Title"].ToString(),
                                DueDate = reader["DueDate"].ToString(),
                                StatusId = reader["StatusId"],
                                StatusName = reader["StatusName"].ToString(),
                                PriorityId = reader["PriorityId"],
                                PriorityName = reader["Name"].ToString(),
                                Description = reader["Description"].ToString(),
                                Visibility = reader["Visibility"].ToString(),
                                CreatedDate = reader["CreatedDate"].ToString(),
                                IsActive = reader["IsActive"],
                                AssignedTo = reader["AssignedTo"].ToString(),
                                Tags = reader["TagsName"].ToString(),
                                TeamMemberId = reader["TeamMemberIds"],
                                TagId = reader["TagIds"]

                            };
                        }
                    }
                }
            }

            return Json(taskDetails);
        }


        #endregion


        #region Task Repost
        public IActionResult TaskReport()
        {
            return View();
        }
        [HttpGet]
        public IActionResult GetTaskReportList(DateTime? fromDate, DateTime? toDate, int? priority, int? status, string sortBy)
        {
            var tasks = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetTaskReporList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Priority", (object?)priority ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            tasks.Add(new
                            {
                                TaskName = reader["TaskName"].ToString(),
                                ProjectName = reader["ProjectName"].ToString(),
                                CreatedDateFormat = reader["CreatedDateFormat"].ToString(),
                                DueDateFormat = reader["DueDateFormat"].ToString(),
                                Priority = reader["Priority"].ToString(),
                                Status = reader["Status"].ToString(),
                            });
                        }
                    }
                }
            }

            return Json(tasks);
        }
        [HttpGet]
        public IActionResult GetProjectTaskReport()
        {
            var projects = new List<object>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetProjectTaskReportList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            projects.Add(new
                            {
                                ProjectId = reader["ProjectId"],
                                ProjectName = reader["ProjectName"],
                                ProjectImage = reader["ProjectImage"],
                                TotalTasks = reader["TotalTasks"],
                                CompletedTasks = reader["CompletedTasks"],
                                InprogressTasks = reader["InprogressTasks"],
                                PendingTasks = reader["PendingTasks"],
                                OnholdTasks = reader["OnholdTasks"]
                            });
                        }
                    }
                }
            }

            return Json(projects);
        }

        #endregion

        #region Task Board
        public IActionResult TaskBoard(int projectid)
        {
            return View();
        }

        public IActionResult GetTaskBoardByProjectId(int projectId)
        {
            object projectSummary = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetTaskBoardByProjectId", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ProjectId", projectId);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            projectSummary = new
                            {
                                ProjectName = reader["ProjectName"],
                                TotalTasks = reader["TotalTasks"],
                                CompletedTasks = reader["CompletedTasks"],
                                PendingTasks = reader["PendingTasks"],
                                AssignedTo = reader["AssignedTo"]
                            };
                        }
                    }
                }
            }
            return Json(projectSummary);
        }


        #endregion
    }
}
