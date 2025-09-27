using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using Microsoft.Extensions.Configuration;
using System.Data.SqlClient;
using OneHR.Models.Data;
using System;
using System.Diagnostics;
using Microsoft.EntityFrameworkCore;

namespace OneHR.Controllers
{
    public class ScheduleController : BaseController
    {

        public ScheduleController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        }
        
        
        public IActionResult Schedule()
        {
            return View();
        }

        #region Schedule
        [HttpPost]
        public IActionResult ScheduleIUD([FromForm] string action, [FromForm] Schedule model)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();
                    using (var cmd = new SqlCommand("SP_ScheduleIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Action", action.ToUpper());
                        cmd.Parameters.AddWithValue("@Id", (object?)model.Id ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DepartmentId", (object?)model.DepartmentId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@EmployeeId", (object?)model.EmployeeId ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Date", (object?)model.Date ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ShiftId", (object?)model.ShiftId ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@MinStartTime", (object?)model.MinStartTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@StartTime", (object?)model.StartTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@MaxStartTime", (object?)model.MaxStartTime ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@MinEndTime", (object?)model.MinEndTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@EndTime", (object?)model.EndTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@MaxEndTime", (object?)model.MaxEndTime ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@BreakStartTime", (object?)model.BreakStartTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@BreakTime", (object?)model.BreakTime ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@BreakEndTime", (object?)model.BreakEndTime ?? DBNull.Value);

                        cmd.Parameters.AddWithValue("@ExtraHours", (object?)model.ExtraHours ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@IsActive", (object?)model.IsActive ?? true);

                        if (action.ToUpper() == "INSERT")
                        {
                            cmd.Parameters.AddWithValue("@CreatedBy", "Admin");
                            cmd.Parameters.AddWithValue("@CreatedOn", DateTime.Now);
                        }
                        else
                        {
                            cmd.Parameters.AddWithValue("@ModifiedBy", "Admin");
                            cmd.Parameters.AddWithValue("@ModifiedOn", DateTime.Now);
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
        public IActionResult GetShiftTime(int? ShiftId)
        {
            try
            {
                var result = new List<object>();

                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    using (var cmd = new SqlCommand("SP_GetShiftTime", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@ShiftId", ShiftId ?? (object)DBNull.Value);

                        using (var reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                result.Add(new
                                {
                                    ShiftId = reader["ShiftId"],
                                    ShiftName = reader["ShiftName"],
                                    StartTime = reader["StartTime"],
                                    EndTime = reader["EndTime"],
                                    MinStartTime = reader["MinStartTime"],
                                    MinEndTime = reader["MinEndTime"],
                                    MaxStartTime = reader["MaxStartTime"],
                                    MaxEndTime = reader["MaxEndTime"],
                                    BreakTime = reader["BreakTime"]
                                });
                            }
                        }
                    }
                }

                return Json(new { success = true, data = result });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error fetching shift timing", error = ex.Message });
            }
        }


        public IActionResult GetScheduleList(DateTime? fromDate, DateTime? toDate, int? departmentId, int? employeeId, bool? status, string sortBy)
        {
            var schedules = new List<dynamic>();

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetScheduleList", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)departmentId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmployeeId", (object?)employeeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            schedules.Add(new
                            {
                                Id = reader["Id"],
                                EmployeeId = reader["EmployeeId"],
                                FullName = reader["FullName"].ToString(),
                                DepartmentName = reader["DepartmentName"].ToString(),
                                Date = reader["Date"],
                                UserAvailableTimings = reader["UserAvailableTimings"].ToString(),
                                ExtraHours = reader["ExtraHours"],
                                IsActive = reader["IsActive"],
                                EmployeeProfile = reader["EmployeeProfile"].ToString()
                            });
                        }
                    }
                }
            }

            // Group by EmployeeId
            var grouped = schedules
                .GroupBy(s => s.EmployeeId)
                .Select(g => new
                {
                    EmployeeId = g.Key,
                    FullName = g.First().FullName,
                    DepartmentName = g.First().DepartmentName,
                    UserAvailableTimings = g.Select(x => x.UserAvailableTimings).ToList(),
                    EmployeeProfile = g.First().EmployeeProfile
                })
                .ToList();

            return Json(grouped);
        }


        [HttpGet]
        public IActionResult GetScheduleById(int id)
        {
            object schedule = null;

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetScheduleById", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ScheduleId", id);

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            schedule = new
                            {
                                Id = reader["Id"],
                                DepartmentId = reader["DepartmentId"],
                                DepartmentName = reader["DepartmentName"].ToString(),
                                EmployeeId = reader["EmployeeId"],
                                FullName = reader["FullName"].ToString(),
                                Date = reader["Date"],
                                ShiftId = reader["ShiftId"],
                                MinStartTime = reader["MinStartTime"],
                                StartTime = reader["StartTime"],
                                MaxStartTime = reader["MaxStartTime"],
                                MinEndTime = reader["MinEndTime"],
                                EndTime = reader["EndTime"],
                                MaxEndTime = reader["MaxEndTime"],
                                BreakStartTime = reader["BreakStartTime"],
                                BreakTime = reader["BreakTime"],
                                BreakEndTime = reader["BreakEndTime"],
                                ExtraHours = reader["ExtraHours"],
                                IsActive = reader["IsActive"],
                                CreatedOn = reader["CreatedOn"],
                                CreatedDateFormat = reader["CreatedDateFormat"].ToString()
                            };
                        }
                    }
                }
            }

            return Json(schedule);
        }



        #endregion
    }
}
