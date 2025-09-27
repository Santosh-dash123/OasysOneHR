using System.Data;
using System.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;
using OneHR.Models.Data;

namespace OneHR.Controllers
{
    public class PromotionController : BaseController
    {
        public PromotionController(ILogger<BaseController> logger, IConfiguration configuration)
             : base(logger, configuration)
        {
        }

        //  List page
        public IActionResult Promotion(string sortBy = null)
        {
            var promotions = FetchPromotions(null, sortBy?.ToUpper());
            return View(promotions);
        }


        //for getting sorting list from SP
        public IActionResult Promotionlist(string sortBy = null)
        {
            var promotions = FetchPromotions(null, sortBy?.ToUpper());
            return Json(promotions);
        }



        //   Insert / Update promotion
        [HttpPost]
        public IActionResult SavePromotion(PromotionTbl data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_PromotionIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : (object)data.Id);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmployeeId", (object?)data.EmployeeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DepartmentId", (object?)data.DepartmentId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DesignationFromId", (object?)data.DesignationFromId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@DesignationToId", (object?)data.DesignationToId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@PromotionDate", (object?)data.PromotionDate ?? DBNull.Value);

                    // Only pass the Action flag
                    cmd.Parameters.AddWithValue("@Action", data.Action);

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }
                if (data.Action == "INSERT")
                {
                    return Json(new { success = true, message = "Promotion saved successfully!" });
                }
                if (data.Action == "UPDATE")
                {
                    return Json(new { success = true, message = "Promotion updated successfully!" });
                }
                return Json(new { success = true, message = "Promotion deleted successfully!" });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving promotion." });
            }
        }



        [HttpGet]
        public IActionResult GetPromotionById(int id)
        {
            var promotion = FetchPromotions(id).FirstOrDefault();
            if (promotion == null) return NotFound();
            return Json(promotion);
        }


        private List<PromotionTbl> FetchPromotions(int? id = null, string sortBy = null)
        {
            var promotions = new List<PromotionTbl>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetPromotionList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@Id", (object?)id ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        promotions.Add(new PromotionTbl
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            CompanyCode = reader["CompanyCode"]?.ToString(),
                            EmployeeId = reader["EmployeeId"] != DBNull.Value ? Convert.ToInt32(reader["EmployeeId"]) : 0,
                            EmployeeName = reader["EmployeeName"]?.ToString(),
                            DepartmentId = reader["DepartmentId"] != DBNull.Value ? Convert.ToInt32(reader["DepartmentId"]) : 0,
                            DepartmentName = reader["DepartmentName"]?.ToString(),
                            DesignationFromId = reader["DesignationFromId"] != DBNull.Value ? Convert.ToInt32(reader["DesignationFromId"]) : 0,
                            FromDesignation = reader["FromDesignation"]?.ToString(),
                            DesignationToId = reader["DesignationToId"] != DBNull.Value ? Convert.ToInt32(reader["DesignationToId"]) : 0,
                            ToDesignation = reader["ToDesignation"]?.ToString(),
                            PromotionDate = reader["PromotionDate"] != DBNull.Value ? Convert.ToDateTime(reader["PromotionDate"]) : (DateTime?)null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedOn"]) : DateTime.MinValue,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? Convert.ToDateTime(reader["ModifiedOn"]) : (DateTime?)null,
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"])
                        });
                    }
                }
            }

            return promotions;
        }
    }
}
