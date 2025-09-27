using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OneHR.Models;
using System.Data;
using System.Data.SqlClient;
using static OneHR.Models.Master.Deals;

namespace OneHR.Controllers.CRM
{
    public class DealsController : BaseController
    {
        public DealsController(ILogger<BaseController> logger, IConfiguration configuration)
            : base(logger, configuration)
        {
        }
        //AUTHOR - Santosh Dash
        //Created Date - 19/08/25
        //ModifyDate- 
        //Use Case - Create Contacts

        public IActionResult Deals()
        {
            return View();
        }

        //Method to Insert Pipeline with stages
        [HttpPost]
        public IActionResult InsertPipelinesWithStages([FromBody] PipelineModel data)
        {
            try
            {
                var stageTable = new DataTable();
                stageTable.Columns.Add("Name", typeof(string));

                foreach (var stage in data.Stages)
                {
                    if (!string.IsNullOrWhiteSpace(stage.Name))
                        stageTable.Rows.Add(stage.Name);
                }

                int pipelineId;

                using (var conn = new SqlConnection(_connectionString))
                {
                    using (var cmd = new SqlCommand("SP_InsertDealPipelineWithStages", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Name", (object)data.Name! ?? DBNull.Value);

                        var tvpParam = cmd.Parameters.AddWithValue("@Stages", stageTable);
                        tvpParam.SqlDbType = SqlDbType.Structured;
                        tvpParam.TypeName = "dbo.StageList";

                        conn.Open();
                        pipelineId = Convert.ToInt32(cmd.ExecuteScalar());
                    }
                }

                return Json(new { success = true, message = "Pipeline saved successfully!", id = pipelineId });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving pipeline." });
            }
        }

        //Method to Save Deals

        [HttpPost]
        public IActionResult SaveDeal(CRMDeals data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                {
                    using (var cmd = new SqlCommand("SP_CRMDealsIUD", conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        cmd.Parameters.AddWithValue("@Id", data.Id == 0 ? DBNull.Value : (object)data.Id);
                        cmd.Parameters.AddWithValue("@DealName", (object)data.DealName! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PipelineId", (object)data.PipelineId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DealStatusId", (object)data.DealStatusId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DealValue", (object)data.DealValue! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@CurrencyId", (object)data.CurrencyId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Period", (object)data.Period! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PeriodValue", (object)data.PeriodValue! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Contact", (object)data.Contact! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ProjectId", (object)data.ProjectId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@DueDate", (object)data.DueDate! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@ExpectedClosingDate", (object)data.ExpectedClosingDate! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Assignee", (object)data.Assignee! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Tags", (object)data.Tags! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@FollowupDate", (object)data.FollowupDate! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@SourceId", (object)data.SourceId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@PriorityId", (object)data.PriorityId! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Description", (object)data.Description! ?? DBNull.Value);
                        cmd.Parameters.AddWithValue("@Action", data.Action);

                        conn.Open();
                        cmd.ExecuteNonQuery();
                    }
                }

                if(data.Action == "INSERT")
                {
                    return Json(new { success = true, message = "Deal Saved successfully!" });
                }
                else if(data.Action == "UPDATE")
                {
                    return Json(new { success = true, message = "Deal Updated successfully!" });
                }
                return Json(new { success = true, message = "Deal Deleted successfully!" });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving deal." });
            }
        }

        //Get CRM Deals For Grid Purpose
        [HttpGet]
        public IActionResult GetCrmDealListForGrid(int? id = null, string sortBy = null)
        {
            List<DealViewModel> deals = new List<DealViewModel>();

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd = new SqlCommand("SP_GetCrmDealList", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", (object)id! ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@SortBy", (object)sortBy! ?? DBNull.Value);

                    con.Open();
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            deals.Add(new DealViewModel
                            {
                                Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                                DealName = reader["DealName"]?.ToString(),
                                PipelineId = reader["PipelineId"] != DBNull.Value ? Convert.ToInt32(reader["PipelineId"]) : 0,
                                PipelineName = reader["PipelineName"]?.ToString(),
                                DealStatusId = reader["DealStatusId"] != DBNull.Value ? Convert.ToInt32(reader["DealStatusId"]) : 0,
                                DealStatusName = reader["DealStatusName"]?.ToString(),
                                DealValue = reader["DealValue"] != DBNull.Value ? Convert.ToDecimal(reader["DealValue"]) : 0,
                                CurrencyId = reader["CurrencyId"] != DBNull.Value ? Convert.ToInt32(reader["CurrencyId"]) : 0,
                                CurrencyName = reader["CurrencyName"]?.ToString(),
                                Period = reader["Period"]?.ToString(),
                                PeriodValue = reader["PeriodValue"] != DBNull.Value ? Convert.ToInt32(reader["PeriodValue"]) : 0,
                                Contact = reader["Contact"]?.ToString(),
                                ProjectId = reader["ProjectId"] != DBNull.Value ? Convert.ToInt32(reader["ProjectId"]) : 0,
                                ProjectName = reader["ProjectName"]?.ToString(),
                                DueDate = reader["DueDate"] != DBNull.Value ? Convert.ToDateTime(reader["DueDate"]) : DateTime.MinValue,
                                ExpectedClosingDate = reader["ExpectedClosingDate"] != DBNull.Value ? Convert.ToDateTime(reader["ExpectedClosingDate"]) : DateTime.MinValue,
                                Assignee = reader["Assignee"]?.ToString(),
                                Tags = reader["Tags"]?.ToString(),
                                TagsName = reader["TagsName"]?.ToString(),
                                FollowupDate = reader["FollowupDate"] != DBNull.Value ? Convert.ToDateTime(reader["FollowupDate"]) : DateTime.MinValue,
                                SourceId = reader["SourceId"] != DBNull.Value ? Convert.ToInt32(reader["SourceId"]) : 0,
                                SourceName = reader["SourceName"]?.ToString(),
                                PriorityId = reader["PriorityId"] != DBNull.Value ? Convert.ToInt32(reader["PriorityId"]) : 0,
                                PriorityName = reader["PriorityName"]?.ToString(),
                                Description = reader["Description"]?.ToString(),
                                IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"])
                            });
                        }
                    }
                }
            }

            var groupedDeals = deals
                .GroupBy(d => d.DealStatusName)
                .Select(g => new
                {
                    StatusName = g.Key,
                    Deals = g.ToList()
                })
                .ToList();

            return Json(groupedDeals);
        }

        //Get CRM Deals For Grid Count
        [HttpGet]
        public IActionResult GetDealsWithCount()
        {
            var result = new List<DealSummaryDto>();

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd = new SqlCommand("SP_GetDealsWithCount", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    con.OpenAsync();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            result.Add(new DealSummaryDto
                            {
                                DealStatusName = reader["DealStatusName"].ToString(),
                                TotalDealValue = reader["TotalDealValue"] != DBNull.Value ? Convert.ToDecimal(reader["TotalDealValue"]) : 0,
                                DealCount = Convert.ToInt32(reader["DealCount"])
                            });
                        }
                    }
                }
            }

            return Json(result);
        }

    }
}
