namespace OneHR.Models
{
    public class sp_InsertBankInfo
    {
        public int EmpId { get; set; }
        public string? Gender { get; set; }
        public DateTime? Dob { get; set; }
        public string? Address { get; set; }
        public string? PassportNo { get; set; }
        public DateTime? PassportExpDate { get; set; }
        public string? Nationality { get; set; }
        public string? Religion { get; set; }
        public string? MartialStatus { get; set; }
        public bool? Spouse { get; set; }
        public int? NoOfChildren { get; set; }
    }
}
