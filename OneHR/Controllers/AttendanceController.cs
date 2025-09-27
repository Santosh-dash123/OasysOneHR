using System.Data;
using System.Data.SqlClient;
using System.Runtime.Intrinsics.Arm;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using OneHR.Models;
using OneHR.Models.SuperAdmin;

namespace OneHR.Controllers
{
    public class AttendanceController : BaseController
    {
        public AttendanceController(ILogger<BaseController> logger, IConfiguration configuration) : base(logger, configuration)
        {
        }
        public IActionResult Index()
        {
            return View();
        }
        #region User Attendance
        public IActionResult EmployeeAttendance()
        {
            var userId = HttpContext.Session.GetInt32("User_id");
            var userName = HttpContext.Session.GetString("Name");

            ViewBag.UserId = userId;
            ViewBag.UserName = userName;

            Attendance todayAttendance = null;

            if (userId != null)
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();
                    var cmd = new SqlCommand(@"
                SELECT TOP 1 *
                FROM Attendance
                WHERE UserId = @UserId AND AttendanceDate = CAST(GETDATE() AS DATE)
                ORDER BY Id DESC", conn);

                    cmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId.Value;

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            todayAttendance = new Attendance
                            {
                                Id = Convert.ToInt32(reader["Id"]),
                                UserId = Convert.ToInt32(reader["UserId"]),
                                AttendanceDate = Convert.ToDateTime(reader["AttendanceDate"]),
                                PunchIn = reader["PunchIn"] == DBNull.Value ? (DateTime?)null : Convert.ToDateTime(reader["PunchIn"]),
                                PunchOut = reader["PunchOut"] == DBNull.Value ? (DateTime?)null : Convert.ToDateTime(reader["PunchOut"]),
                                WorkHours = reader["WorkHours"] == DBNull.Value ? (decimal?)null : Convert.ToDecimal(reader["WorkHours"])
                            };
                        }

                    }
                }
            }

            ViewBag.Attendance = todayAttendance;
            return View();
        }

        [HttpPost]
        public IActionResult CheckIn()
        {
            var userId = HttpContext.Session.GetInt32("User_id");
            var companyCode = HttpContext.Session.GetString("CompanyCode");
            if (userId == null) return Json(new { success = false });
            string formattedCompanyCode = $"CO{companyCode.PadLeft(4, '0')}";

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                var cmd = new SqlCommand("sp_CheckIn", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId.Value;
                cmd.Parameters.Add("@CompanyCode", SqlDbType.VarChar, 10).Value = formattedCompanyCode; // send formatted code
                cmd.ExecuteNonQuery();
            }

            return Json(new { success = true });
        }
        [HttpPost]
        public IActionResult CheckOut()
        {
            var userId = HttpContext.Session.GetInt32("User_id");
            if (userId == null) return Json(new { success = false });

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                var cmd = new SqlCommand("sp_CheckOut", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId.Value;
                cmd.ExecuteNonQuery();
            }

            return Json(new { success = true });
        }

        [HttpGet]
        public IActionResult GetAttendanceSummary(DateTime? fromDate, DateTime? toDate, string? status, string? sortBy)
        {
            var attendanceList = new List<object>();
            var userId = HttpContext.Session.GetInt32("User_id");
            if (userId == null)
            {
                return RedirectToAction("Login", "Auth");
                //return Json(new { data = attendanceList, success = false, message = "Session expired or user not logged in." });
            }

            using (var con = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("sp_GetAttendanceSummary", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    // Required param
                    cmd.Parameters.AddWithValue("@UserId", userId.Value);

                    // Optional params - handle NULLs
                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                    con.Open();
                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            attendanceList.Add(new
                            {
                                Date = reader["Date"]?.ToString(),
                                CheckIn = reader["Check In"]?.ToString(),
                                Status = reader["Status"]?.ToString(),
                                CheckOut = reader["Check Out"]?.ToString(),
                                Break = reader["Break"]?.ToString(),
                                Late = reader["Late"]?.ToString(),
                                Overtime = reader["Overtime"]?.ToString(),
                                ProductionHours = reader["Production Hours"]?.ToString()
                            });
                        }
                    }
                }
            }

            // Format for jQuery DataTables
            return Json(attendanceList);
        }

        [HttpGet]
        public IActionResult GetEmpAttendanceDashboard()
        {
            var userId = HttpContext.Session.GetInt32("User_id");
            if (userId == null)
            {
                return RedirectToAction("Login", "Auth");
                //return Json(new { success = false, message = "Session expired or user not logged in." });
            }
            object dashboardData = null;
            List<object> breakList = new List<object>();

            using (var con = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("sp_GetEmpAttendanceDashboard", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@UserId", userId.Value);

                    con.Open();
                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            dashboardData = new
                            {

                                // PunchIn & PunchOut
                                PunchIn = reader["PunchInTime"] != DBNull.Value ? Convert.ToDateTime(reader["PunchInTime"]) : (DateTime?)null,
                                PunchOut = reader["PunchOutTime"] != DBNull.Value ? Convert.ToDateTime(reader["PunchOutTime"]) : (DateTime?)null,

                                //Daily summary
                                TotalHours = reader["TotalHours"] != DBNull.Value ? Convert.ToDecimal(reader["TotalHours"]) : 0,
                                ProductiveHours = reader["ProductiveHours"] != DBNull.Value ? Convert.ToDecimal(reader["ProductiveHours"]) : 0,
                                BreakHours = reader["BreakHours"] != DBNull.Value ? Convert.ToDecimal(reader["BreakHours"]) : 0,
                                OvertimeHours = reader["OvertimeHours"] != DBNull.Value ? Convert.ToDecimal(reader["OvertimeHours"]) : 0,

                                //Dashboard totals
                                TotalHoursToday = reader["TotalHoursToday"] != DBNull.Value ? Convert.ToDecimal(reader["TotalHoursToday"]) : 0,
                                TotalHoursWeek = reader["TotalHoursWeek"] != DBNull.Value ? Convert.ToDecimal(reader["TotalHoursWeek"]) : 0,
                                TotalHoursMonth = reader["TotalHoursMonth"] != DBNull.Value &&
                                decimal.TryParse(reader["TotalHoursMonth"].ToString(), out var thm) ? thm : 0,
                                OvertimeThisMonth = reader["OvertimeThisMonth"] != DBNull.Value ? Convert.ToDecimal(reader["OvertimeThisMonth"]) : 0

                            };
                        }
                        // ---- Next Result: Break details ----
                        if (reader.NextResult())
                        {
                            while (reader.Read())
                            {
                                breakList.Add(new
                                {
                                    StartTime = reader["BreakStart"] != DBNull.Value ? reader["BreakStart"].ToString() : null,
                                    EndTime = reader["BreakEnd"] != DBNull.Value ? reader["BreakEnd"].ToString() : null
                                });
                            }
                        }
                    }
                }
            }

            return Json(new { success = true, data = dashboardData, breaks = breakList });
        }

        #endregion

        #region Admin Attendace

        public IActionResult AdminAttendance()
        {
            return View();
        }

        [HttpGet]
        public IActionResult GetAdminAttendanceSummary(DateTime? fromDate, DateTime? toDate, int? dep, string? status, string? sortBy)
        {
            var attendanceList = new List<object>();

            var userId = HttpContext.Session.GetInt32("User_id");
            var companyCode = HttpContext.Session.GetString("CompanyCode");  //  directly from session

            if (userId == null || string.IsNullOrEmpty(companyCode))
            {
                return Json(new { data = attendanceList, success = false, message = "Session expired or user not logged in." });
            }

            using (var con = new SqlConnection(_connectionString))
            {
                using (var cmd = new SqlCommand("sp_GetAdminAttendanceSummary", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@FromDate", (object?)fromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)toDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)dep ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)companyCode ?? DBNull.Value); // ✅ pass from session

                    con.Open();
                    using (var reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            attendanceList.Add(new
                            {
                                EmployeeName = reader["Employee Name"]?.ToString(),
                                EmployeeProfile = reader["EmployeeProfile"]?.ToString(),
                                Department = reader["DepartmentName"]?.ToString(),
                                Status = reader["Status"]?.ToString(),
                                CheckIn = reader["Check In"]?.ToString(),
                                CheckOut = reader["Check Out"]?.ToString(),
                                Break = reader["Break"]?.ToString(),
                                Late = reader["Late"]?.ToString(),
                                ProductionHours = reader["Production Hours"]?.ToString()
                            });
                        }
                    }
                }
            }

            return Json(new { data = attendanceList, success = true });
        }

        [HttpGet]

        public IActionResult GetAdminDashboardSummary(DateTime? fromDate, DateTime? toDate)
        {
            var userId = HttpContext.Session.GetInt32("User_id");
            var companyCode = HttpContext.Session.GetString("CompanyCode");
            if (userId == null || string.IsNullOrEmpty(companyCode))
                return Json(new { success = false, message = "Session expired" });

            //string formattedCompanyCode = $"CO{companyCode.PadLeft(4, '0')}";

            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var cmd = new SqlCommand("sp_GetAttendanceSummaryDashboard", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)companyCode ?? DBNull.Value);
                    cmd.Parameters.Add("@FromDate", SqlDbType.Date).Value = (object)fromDate ?? DBNull.Value;
                    cmd.Parameters.Add("@ToDate", SqlDbType.Date).Value = (object)toDate ?? DBNull.Value;

                    using (var reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            var result = new
                            {
                                TotalEmployees = reader["TotalEmployees"],
                                Present = reader["Present"],
                                LateLogin = reader["LateLogin"],
                                Uninformed = reader["Uninformed"],
                                Permission = reader["Permission"],
                                Absent = reader["Absent"],
                                AbsentEmployeeProfiles = reader["AbsentEmployeeProfiles"]
                            };
                            return Json(new { success = true, data = result });
                        }
                    }
                }
            }

            return Json(new { success = false, message = "No data found" });
        }

        #endregion
    }
}


