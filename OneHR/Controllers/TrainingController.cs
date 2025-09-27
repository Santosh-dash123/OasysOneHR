using System.Data;
using System.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;

namespace OneHR.Controllers
{
    public class TrainingController : BaseController
    {
        public TrainingController(ILogger<BaseController> logger, IConfiguration configuration)
           : base(logger, configuration)
        {
        }

        #region-----------------Training_Type------------------------
        public IActionResult Training_Type(string sortBy = null)
        {
            var trainingTypes = FetchTrainingTypes(null, sortBy?.ToUpper());
            return View(trainingTypes);
        }

        //for getting sorting list from SP
        public IActionResult Traninging_TypeSorting(string sortBy = null)
        {
            var traninging_TypeSorting = FetchTrainingTypes(null, sortBy?.ToUpper());
            return Json(traninging_TypeSorting); // plain JSON list
        }


        [HttpGet]
        public IActionResult ViewTrainingType(int id)
        {
            var trainingType = FetchTrainingTypes(id).FirstOrDefault();
            if (trainingType == null)
                return Json(null);

            return Json(trainingType);
        }

        [HttpPost]
        public IActionResult SaveTrainingType(TrainingType data)
        {
            try
            { 
                
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_TrainingTypeIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@TrainingTypeId", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TrainingTypeName", (object?)data.TrainingTypeName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TDescription", (object?)data.TDescription ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Training type saved successfully!",
                    "UPDATE" => "Training type updated successfully!",
                    "DELETE" => "Training type deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving Asset Type." });
            }
        }

        private List<TrainingType> FetchTrainingTypes(int? trainingTypeId = null, string? sortBy = null)
        {
            var trainingTypes = new List<TrainingType>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetTrainingTypeList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@TrainingTypeId", (object?)trainingTypeId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        trainingTypes.Add(new TrainingType
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            TrainingTypeName = reader["TrainingTypeName"]?.ToString(),
                            TDescription = reader["TDescription"]?.ToString(),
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

            return trainingTypes;
        }

        #endregion




        #region-----------------Trainer------------------------
       
        public IActionResult Trainer()
        {
            var trainer = FetchTrainers(); 
            return View(trainer);
        }



        //data sort return in json for AJAX
        [HttpGet]
        public IActionResult GetTrainers(string? sortBy = null)
        {
            var trainers = FetchTrainers(null, sortBy?.ToUpper());
            return Json(trainers);  
        }



        [HttpGet]
        public IActionResult GetTrainer(int id)
        {
            var trainer = FetchTrainers(id).FirstOrDefault();
            if (trainer == null) return Json(null);
            return Json(trainer);
        }

        [HttpPost]
        public IActionResult SaveTrainer(Trainer data, IFormFile? ProfileImage)
        {
            try
            {
                string imagePath = data.ProfileImagePath;

                // Handle image upload
                if (ProfileImage != null && ProfileImage.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                    if (!Directory.Exists(uploadDir))
                        Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid().ToString() + Path.GetExtension(ProfileImage.FileName);
                    string fullPath = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        ProfileImage.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_TrainerIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@TrainerId", (object?)data.Id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@FirstName", (object?)data.FirstName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@LastName", (object?)data.LastName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Role", (object?)data.Role ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Phone", (object?)data.Phone ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Email", (object?)data.Email ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Description", (object?)data.Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ProfileImagePath", (object?)imagePath ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Trainer saved successfully!",
                    "UPDATE" => "Trainer updated successfully!",
                    "DELETE" => "Trainer deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message, imagePath });
            }
            catch (Exception ex)
            {
                // Optionally log the exception
                return Json(new { success = false, message = "Error while saving Trainer." });
            }
        }

      
        private List<Trainer> FetchTrainers(int? trainerId = null, string? sortBy = null)
        {
            var trainers = new List<Trainer>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetTrainerList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@TrainerId", (object?)trainerId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        trainers.Add(new Trainer
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            FirstName = reader["FirstName"]?.ToString(),
                            LastName = reader["LastName"]?.ToString(),
                            Role = reader["Role"] != DBNull.Value ? (int?)Convert.ToInt32(reader["Role"]) : null,
                            RoleMaster = reader["RoleMaster"]?.ToString(),  
                            Phone = reader["Phone"]?.ToString(),
                            Email = reader["Email"]?.ToString(),
                            Description = reader["Description"]?.ToString(),
                            Status = reader["Status"]?.ToString(),
                            ProfileImagePath = reader["ProfileImagePath"]?.ToString(),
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

            return trainers;
        }


        #endregion



        #region-----------------Training------------------------

        public IActionResult Trainings(string sortBy = null)
        {
            var trainings = FetchTrainings(null, sortBy?.ToUpper());
            return View(trainings);
        }

        [HttpGet]
        public IActionResult GetTraining(int id)
        {
            var training = FetchTrainings(id).FirstOrDefault();
            if (training == null) return Json(null);
            return Json(training);
        }
        [HttpPost]
        public IActionResult SaveTraining(Trainings data)
        {
            try
            {
                if (data.Action == "DELETE")
                {
                    data.Status = "InActive";
                }
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_TrainingsIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Id", (object?)data.Id ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TrainingTypeId", (object?)data.TrainingTypeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TrainerId", (object?)data.TrainerId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmployeeId", (object?)data.EmployeeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@TrainingCost", (object?)data.TrainingCost ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@StartDate", (object?)data.StartDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EndDate", (object?)data.EndDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Description", (object?)data.Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? "Inactive");
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Training saved successfully!",
                    "UPDATE" => "Training updated successfully!",
                    "DELETE" => "Training marked as Inactive!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error while saving Training." });
            }
        }



        private List<Trainings> FetchTrainings(int? trainingId = null, string? sortBy = null)
        {
            var trainings = new List<Trainings>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetTrainingsList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@Id", (object?)trainingId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        trainings.Add(new Trainings
                        {
                            Id = reader["Id"] != DBNull.Value ? Convert.ToInt32(reader["Id"]) : 0,
                            TrainingTypeId = reader["TrainingTypeId"] != DBNull.Value ? Convert.ToInt32(reader["TrainingTypeId"]) : 0,
                            TrainerId = reader["TrainerId"] != DBNull.Value ? Convert.ToInt32(reader["TrainerId"]) : 0,
                            EmployeeId = reader["EmployeeId"] != DBNull.Value ? Convert.ToInt32(reader["EmployeeId"]) : 0,
                            TrainingCost = reader["TrainingCost"] != DBNull.Value ? (decimal?)Convert.ToDecimal(reader["TrainingCost"]) : null,
                            StartDate = reader["StartDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["StartDate"]) : null,
                            EndDate = reader["EndDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["EndDate"]) : null,
                            Description = reader["Description"]?.ToString(),
                            Status = reader["Status"] != DBNull.Value ? reader["Status"].ToString() : string.Empty,
                            CompanyCode = reader["CompanyCode"]?.ToString(),
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null,

                            // From SP joins
                            TrainingTypeName = reader["TrainingTypeName"]?.ToString(),
                            TrainerName = reader["TrainerName"]?.ToString(),
                            EmployeeName = reader["EmployeeName"]?.ToString()
                        });
                    }
                }
            }

            return trainings;
        }

        //for getting sorting list from SP
        public IActionResult TraningsSorting(string sortBy = null)
        {
            var traningingsSorting = FetchTrainings(null, sortBy?.ToUpper());
            return Json(traningingsSorting); // plain JSON list
        }
        [HttpGet]
        public IActionResult ViewTraining(int id)
        {
            var trainingType = FetchTrainingTypes(id).FirstOrDefault();
            if (trainingType == null)
                return Json(null);

            return Json(trainingType);
        }
        #endregion

    }
}
