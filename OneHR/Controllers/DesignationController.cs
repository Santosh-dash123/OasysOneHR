using Microsoft.AspNetCore.Mvc;
using OneHR.Models;
using System.Data;
using System.Data.SqlClient;

namespace OneHR.Controllers
{
    public class DesignationController : Controller
    {
        private readonly ILogger<DesignationController> _logger;
        private readonly string _connectionString;

        public DesignationController(ILogger<DesignationController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _connectionString = configuration.GetConnectionString("HRConnection");
        }

        #region-----------------Designation_Details------------------------

        [HttpGet]
        public IActionResult Designation()
        {
            var designations = FetchDesignations();

            ViewBag.Totaldesignations = designations.Count();
            ViewBag.TotalDepartments = designations.Select(d => d.DepartmentId).Distinct().Count();
            ViewBag.Activedesignations = designations.Count(d => d.StatusName == "Active");
            ViewBag.Inactivedesignations = designations.Count(d => d.StatusName == "InActive");
          
            return View(designations);
        }




        [HttpPost]
        public IActionResult SaveDesignation(Designation data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_DesignationIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@DesignationId", (object?)data.Id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DesignationName", (object?)data.DesignationName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)data.DepartmentId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@GradeId", (object?)data.GradeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@StatusId", (object?)data.StatusId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Designation saved successfully!",
                    "UPDATE" => "Designation updated successfully!",
                    "DELETE" => "Designation deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while saving designation.");
                return Json(new { success = false, message = "Error while saving designation." });
            }
        }

        private List<Designation> FetchDesignations(int? id = null)
        {
            var list = new List<Designation>();

            using (var conn = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetDesignationtbl", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Id", (object?)id ?? DBNull.Value);

                conn.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        list.Add(new Designation
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            DesignationName = reader["DesignationName"]?.ToString(),
                            DepartmentName = reader["DepartmentName"]?.ToString(),
                            DepartmentId = reader["DepartmentId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["DepartmentId"]) : null,
                            GradeType = reader["GradeType"]?.ToString(),
                            GradeId = reader["GradeId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["GradeId"]) : null,
                            StatusName = reader["StatusName"]?.ToString(),
                            StatusId = reader["StatusId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["StatusId"]) : null,
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"]),
                            CreatedBy = reader["CreatedBy"]?.ToString(),
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"]?.ToString(),
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null
                        });
                    }
                }
            }

            return list;
        }
        #endregion
    }
}
