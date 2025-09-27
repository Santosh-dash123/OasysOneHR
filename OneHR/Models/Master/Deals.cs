using System.ComponentModel.DataAnnotations;

namespace OneHR.Models.Master
{
    public class Deals
    {
        public class DEALPIPELINEMst
        {
            [Key]
            public int ID { get; set; }
            public string? NAME { get; set; }
            public DateTime? CREATEDDATE { get; set; }
            public bool? ISACTIVE { get; set; }
        }

        //Those PipelineModel And StageModel For Insert Pipeline with stages
        public class PipelineModel
        {
            public string? Name { get; set; }
            public List<StageModel> Stages { get; set; } = new List<StageModel>();
        }

        public class StageModel
        {
            public string? Name { get; set; }
        }
    }
}
