using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using OneHR.Models;
using System.Net.Sockets;
using Microsoft.EntityFrameworkCore;

namespace OneHR.Controllers
{
    public class TicketController : BaseController
    {
        public TicketController(ILogger<BaseController> logger, IConfiguration configuration)
          : base(logger, configuration)
        {
        }

        #region-----------------Tickets------------------------
        public IActionResult Ticket()
        {
            var tickets = FetchTickets(); // fetch all tickets for display 

            ViewBag.NewTicketsCount = tickets.Count;
            ViewBag.OpenTicketsCount = tickets.Count(t => t.Status == "Reopened");
            ViewBag.SolvedTicketsCount = tickets.Count(t => t.Status == "Closed");
            ViewBag.PendingTicketsCount = tickets.Count(t => t.Status == "Inprogress");

            ViewBag.UserName = HttpContext.Session.GetString("Name") ?? "Guest";
            ViewBag.UserId = HttpContext.Session.GetInt32("User_id");
            try
            {
                using (var con = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_TicketDashboardCounts", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    con.Open();

                    using (var reader = cmd.ExecuteReader())
                    {

                        var ticketCategories = new List<dynamic>();
                        while (reader.Read())
                        {
                            ticketCategories.Add(new
                            {
                                CategoryId = reader["CategoryId"],
                                CategoryName = reader["CategoryName"]?.ToString(),
                                TicketCount = reader["TicketCount"]
                            });
                        }
                        ViewBag.TicketCategories = ticketCategories;

                        // Move to second result set: IT Employees
                        reader.NextResult();

                        var itAgents = new List<dynamic>();
                        while (reader.Read())
                        {
                            itAgents.Add(new
                            {
                                EmployeeId = reader["EmployeeId"],
                                EmployeeName = reader["EmployeeName"]?.ToString(),
                                ImagePath = reader["ImagePath"]?.ToString(),
                                TicketCount = reader["TicketCount"]
                            });
                        }
                        ViewBag.ITAgents = itAgents;
                    }
                }
            }
            catch (Exception ex)
            {
                ViewBag.TicketCategories ??= new List<dynamic>();
                ViewBag.ITAgents ??= new List<dynamic>();

            }

            return View(tickets);
        }
        public IActionResult GetTicketById(int id)
        {
            var ticket = FetchTickets().FirstOrDefault(t => t.ID == id);
            return Json(ticket);
        }

        [HttpGet]
        public IActionResult GetTickets(string? sortBy)
        {
            var tickets = FetchTickets(null, sortBy);
            return Json(tickets);
        }

        [HttpPost]
        public async Task<IActionResult> SaveTicket([FromForm] Tickets data, [FromServices] EmailService emailService)
        {

            var userId = HttpContext.Session.GetInt32("User_id");
            var userName = HttpContext.Session.GetString("Name");

            if (userId == null || string.IsNullOrEmpty(userName))
            {
                return Json(new { success = false, message = "Session expired. Please login again." });
            }

            try
            {
                using var conn = new SqlConnection(_connectionString);
                using var cmd = new SqlCommand("SP_TicketsIUD", conn) { CommandType = CommandType.StoredProcedure };

                cmd.Parameters.AddWithValue("@ID", (object?)data.ID ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Title", (object?)data.Title ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@EventCategory", (object?)data.EventCategory ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Subject", (object?)data.Subject ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@AssignTo", (object?)data.AssignTo ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@TicketDescription", (object?)data.TicketDescription ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Priority", (object?)data.Priority ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@UserID", userId.Value);
                cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                conn.Open();
                cmd.ExecuteNonQuery();
 
                if (data.Action == "INSERT" && !string.IsNullOrEmpty(data.AssignTo))
                {
                    string body = $@"
                        <p><b>New Ticket Created</b></p>
                        <p><b>Created By:</b> {userName} (ID: {userId})</p>
                        <p><b>Title:</b> {data.Title}</p>
                        <p><b>Description:</b><br/>{data.TicketDescription}</p>";

                    await emailService.SendEmailAsync(
                        data.AssignTo,
                        data.Title,
                        data.TicketDescription ?? "",
                        userName ?? "OneHR Support"
                    );  
                }

                var message = data.Action switch
                {
                    "INSERT" => "Ticket and Mail Send successfully!",
                    "UPDATE" => "Ticket updated successfully!",
                    "DELETE" => "Ticket deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error while saving ticket: " + ex.Message });
            }
        }


        private List<Tickets> FetchTickets(int? id = null, string? sortBy = null)
        {
            var tickets = new List<Tickets>();
            var userId = HttpContext.Session.GetInt32("User_id");

            if (userId == null)
            {
                return tickets;
            }

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetTicketsList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@ID", (object?)id ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@UserID", userId.Value);
                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        tickets.Add(new Tickets
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            Tickets_id = reader["Tickets_id"]?.ToString(),
                            UserID = reader["UserID"] != DBNull.Value ? Convert.ToInt32(reader["UserID"]) : 0,
                            Name = reader["Name"]?.ToString(),
                            Title = reader["Title"]?.ToString(),
                            EventCategory = reader["EventCategory"] != DBNull.Value ? Convert.ToInt32(reader["EventCategory"]) : 0,
                            CategoryName = reader["CategoryName"]?.ToString(),
                            Subject = reader["Subject"]?.ToString(),
                            AssignTo = reader["AssignTo"]?.ToString(),
                            AssignToName = reader["AssignToName"]?.ToString(),
                            TicketDescription = reader["TicketDescription"]?.ToString(),
                            Priority = reader["Priority"]?.ToString(),
                            Status = reader["Status"]?.ToString(),
                            CompanyCode = reader["CompanyCode"]?.ToString(),
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"]),
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null

                        });
                    }
                }
            }

            return tickets;
        }
        #endregion


        #region-----------------Ticket_Details------------------------

        public IActionResult TicketDetails(int? id)
        {
            if (id == null) return NotFound();

            var ticket = FetchTickets(id).FirstOrDefault();
            if (ticket == null) return NotFound();

            // Fetch ticket replies
            ViewBag.Replies = FetchTicketReplies(ticket.ID);

            return View(ticket);
        }
        [HttpPost]
        public IActionResult SaveTicketReply([FromForm] TicketReply data, string action)
        {
            try
            {
                using (var con = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_TicketReplyIUD", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Id", (object?)data.Id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TicketId", (object?)data.TicketId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Message", (object?)data.Message ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@RepliedBy", (object?)data.RepliedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", action ?? "INSERT");

                    con.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = action switch
                {
                    "INSERT" => "Reply added successfully!",
                    "UPDATE" => "Reply updated successfully!",
                    "DELETE" => "Reply deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error: " + ex.Message });
            }
        }
        private List<TicketReply> FetchTicketReplies(int ticketId)
        {
            var replies = new List<TicketReply>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetTicketReplies", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@TicketId", ticketId);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        replies.Add(new TicketReply
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            TicketId = reader["TicketId"] != DBNull.Value ? Convert.ToInt32(reader["TicketId"]) : 0,
                            Message = reader["Message"]?.ToString(),
                            RepliedBy = reader["RepliedBy"]?.ToString(),
                            RepliedOn = reader["RepliedOn"] != DBNull.Value
                                ? Convert.ToDateTime(reader["RepliedOn"])
                                : DateTime.Now,
                            IsActive = true
                        });
                    }
                }
            }

            return replies;
        }



        #endregion


    }
}
