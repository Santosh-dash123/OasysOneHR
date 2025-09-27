using Microsoft.AspNetCore.Mvc;
using OneHR.Models;
using System.Data;
using System.Data.SqlClient;

namespace OneHR.Controllers
{
    public class DepartmentController : Controller
    {
        private readonly ILogger<DepartmentController> _logger;
        private readonly string _connectionString;

        public DepartmentController(ILogger<DepartmentController> logger, IConfiguration configuration)
        {
            _logger = logger;
            _connectionString = configuration.GetConnectionString("HRConnection");
        }

        #region -----------------Department_Details------------------------

        // Department list page
        [HttpGet]
        public IActionResult Department()
        {
            var departments = FetchDepartments();
            return View(departments);
        }

        // View single department
        [HttpGet]
        public IActionResult ViewDepartment(int id)
        {
            var department = FetchDepartments(id).FirstOrDefault();
            if (department == null)
                return Json(null);

            return Json(department);
        }

        // Insert / Update / Delete
        [HttpPost]
        public IActionResult SaveDepartment(Department data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_DepartmentIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)data.Id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentName", (object?)data.DepartmentName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@StatusId", (object?)data.StatusId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Department saved successfully!",
                    "UPDATE" => "Department updated successfully!",
                    "DELETE" => "Department deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while saving department.");
                return Json(new { success = false, message = "Error while saving department." });
            }
        }

        // Fetch list or single department
        private List<Department> FetchDepartments(int? id = null)
        {
            var list = new List<Department>();

            using (var conn = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetDepartmenttbl", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Id", (object?)id ?? DBNull.Value);

                conn.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        list.Add(new Department
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            DepartmentName = reader["DepartmentName"]?.ToString(),
                            StatusId = reader["StatusId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["StatusId"]) : null,
                            StatusName = reader["StatusName"]?.ToString(),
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
