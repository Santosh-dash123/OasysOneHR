using System;

using System.ComponentModel.DataAnnotations;

using System.ComponentModel.DataAnnotations.Schema;

namespace OneHR.Models

{

    public class Trainings

    {

        [Key]

        public int Id { get; set; }

        public int TrainingTypeId { get; set; }

        public int TrainerId { get; set; }

        public int EmployeeId { get; set; }

        public decimal? TrainingCost { get; set; }

        public DateTime? StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        public string? Description { get; set; }

        public string? Status { get; set; }

        public string? CompanyCode { get; set; }

        public int? CreatedBy { get; set; }

        public DateTime? CreatedOn { get; set; }

        public int? ModifiedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }


        [NotMapped]

        public string? TrainingTypeName { get; set; }

        [NotMapped]

        public string? TrainerName { get; set; }  

        [NotMapped]

        public string? EmployeeName { get; set; }  

        [NotMapped]

        public string? Action { get; set; }

    }

}

