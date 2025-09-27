using System.Data;
using System.Data.SqlClient;
using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;

namespace OneHR.Controllers
{
    public class ApprisalController : BaseController
    {
        public ApprisalController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        } 
        #region-----------------goal_type------------------------
        public IActionResult goal_type()
        {
            return View();
        }


        [HttpPost]
        public IActionResult SaveGoalType([FromForm] GoalType data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_GoalTypeIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@GoalName", (object?)data.GoalName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@GoalDesc", (object?)data.GoalDesc ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Goal Type saved successfully!",
                    "UPDATE" => "Goal Type updated successfully!",
                    "DELETE" => "Goal Type deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving Goal Type." });
            }
        }
        [HttpGet]
        public IActionResult FetchGoalTypes(int? id = null, string? sortBy = null)
        {
            var goalTypes = new List<GoalType>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetGoalTypeList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Id", (object?)id ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        goalTypes.Add(new GoalType
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            GoalName = reader["GoalName"]?.ToString(),
                            GoalDesc = reader["GoalDesc"]?.ToString(),
                            Status = reader["Status"]?.ToString(),
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"]),
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null
                        });
                    }
                }
            }

            return Json(goalTypes); // ✅ Return as JSON for AJAX
        }




        #endregion



        #region-----------------goal_tracking------------------------

        public IActionResult goal_tracking()
        {
            var goal_tracking = FetchGoalTracking();

            ViewBag.UserName = HttpContext.Session.GetString("Name");
            ViewBag.UserId = HttpContext.Session.GetInt32("User_id");

            return View(goal_tracking);
        }


        [HttpPost]
        public IActionResult SaveGoalTracking([FromForm] GoalTracking data)
        {
            try
            {
                var userId = HttpContext.Session.GetInt32("User_id");
                var userName = HttpContext.Session.GetString("Name");

                if (userId == null)
                {
                    return Json(new { success = false, message = "Session expired or user not logged in." });
                }

                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_GoalTrackingIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    // cmd.Parameters.AddWithValue("@ID", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ID", DBNull.Value);
                    cmd.Parameters.AddWithValue("@GoalTypeId", (object?)data.GoalTypeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Subject", (object?)data.Subject ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TargetAchievement", (object?)data.TargetAchievement ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@StartDate", (object?)data.StartDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EndDate", (object?)data.EndDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Description", (object?)data.Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Progress", (object?)data.Progress ?? DBNull.Value);

                    // userId is the goal owner
                    cmd.Parameters.AddWithValue("@UserID", userId.Value);
                    cmd.Parameters.AddWithValue("@Action", "INSERT");
                    // cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Goal Tracking saved successfully!",
                    "UPDATE" => "Goal Tracking updated successfully!",
                    "DELETE" => "Goal Tracking deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving Goal Tracking." });
            }
        }


        public IActionResult FetchGoalTracking(int? id = null, string? sortBy = null)
        {
            var goalTrackingList = new List<object>();
            var userId = HttpContext.Session.GetInt32("User_id");

            if (userId == null)
            {
                return Json(new { data = goalTrackingList, success = false, message = "Session expired or user not logged in." });
            }

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetGoalTrackingList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@ID", (object?)id ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@UserID", userId.Value);    
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        goalTrackingList.Add(new
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            GoalTypeId = reader["GoalTypeId"] != DBNull.Value ? Convert.ToInt32(reader["GoalTypeId"]) : 0,
                            UserID = reader["UserID"] != DBNull.Value ? Convert.ToInt32(reader["UserID"]) : 0,
                            Subject = reader["Subject"]?.ToString(),
                            GoalName = reader["GoalName"]?.ToString(),
                            TargetAchievement = reader["TargetAchievement"]?.ToString(),
                            StartDate = reader["StartDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["StartDate"]) : null,
                            EndDate = reader["EndDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["EndDate"]) : null,
                            Description = reader["Description"]?.ToString(),
                            Status = reader["Status"]?.ToString(),
                            Progress = reader["Progress"] != DBNull.Value ? Convert.ToInt32(reader["Progress"]) : 0,
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"]),
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null,
                            Name = reader["Name"]?.ToString()   // ✅ include username
                        });
                    }
                }
            }

            return Json(new { data = goalTrackingList, success = true });
        }



        #endregion 

        #region-----------------performance_appraisal------------------------
        public IActionResult performance_appraisal()
        {
            return View();
        }
        #endregion


        #region-----------------performance_indicator------------------------
        public IActionResult performance_indicator()
        {
            return View();
        }
        #endregion

        #region-----------------performance_review------------------------
        public IActionResult performance_review()
        {
            return View();
        }
        #endregion
    }
}
