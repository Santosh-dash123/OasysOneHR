using System.Data;
using System.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;

namespace OneHR.Controllers
{
    public class HolidayController : BaseController
    {
        public HolidayController(ILogger<BaseController> logger, IConfiguration configuration)
          : base(logger, configuration)
        {
        }

        // List page
        public IActionResult Holidays()
        {
            var holidays = FetchHolidays();
            return View(holidays);
        }

        [HttpGet]
        public IActionResult FetchHolidaysJson(int year, int? holidayId = null)
       {
            var holidays = FetchHolidays(holidayId, year);
            return Json(holidays);
        }


        // Insert / Update / Delete
        [HttpPost]
        public IActionResult SaveHoliday(Holiday data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_HolidayIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@HolidayId", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@HolidayName", (object?)data.HolidayName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@HolidayDate", (object?)data.HolidayDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@H_Description", (object?)data.H_Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@StatusId", (object?)data.StatusId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message;

                switch (data.Action)
                {
                    case "INSERT":
                        message = "Holiday saved successfully!";
                        break;

                    case "UPDATE":
                        message = "Holiday updated successfully!";
                        break;

                    case "DELETE":
                        message = "Holiday deleted successfully!";
                        break;

                    default:
                        message = "Operation completed!";
                        break;
                }

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving holiday." });
            }
        }

        // Fetch holidays from DB
        private List<Holiday> FetchHolidays(int? holidayId = null ,int? year=null)
        {
            var holidays = new List<Holiday>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetHolidayList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@HolidayId", (object?)holidayId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Year", (object?)year ?? DBNull.Value);
              
                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        holidays.Add(new Holiday
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            HolidayName = reader["HolidayName"]?.ToString(),
                            HolidayDate = reader["HolidayDate"] != DBNull.Value ? Convert.ToDateTime(reader["HolidayDate"]) : DateTime.MinValue,
                            H_Description = reader["H_Description"]?.ToString(),
                            StatusId = reader["StatusId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["StatusId"]) : null,
                            StatusName = reader["StatusName"]?.ToString(),
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"]),
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null
                        });
                    }
                }
            }

            return holidays;
        }
    }
}
