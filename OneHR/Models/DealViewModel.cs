namespace OneHR.Models
{
    public class DealViewModel
    {
        public int? Id { get; set; }
        public string? DealName { get; set; }
        public int? PipelineId { get; set; }
        public string? PipelineName { get; set; }
        public int? DealStatusId { get; set; }
        public string? DealStatusName { get; set; }
        public decimal? DealValue { get; set; }
        public int? CurrencyId { get; set; }
        public string? CurrencyName { get; set; }
        public string? Period { get; set; }
        public int? PeriodValue { get; set; }
        public string? Contact { get; set; }
        public int? ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? ExpectedClosingDate { get; set; }
        public string? Assignee { get; set; }
        public string? Tags { get; set; }
        public string? TagsName { get; set; }
        public DateTime? FollowupDate { get; set; }
        public int? SourceId { get; set; }
        public string? SourceName { get; set; }
        public int? PriorityId { get; set; }
        public string? PriorityName { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}
