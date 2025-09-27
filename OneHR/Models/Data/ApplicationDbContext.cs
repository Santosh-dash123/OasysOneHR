using HROne.Models;
using Microsoft.EntityFrameworkCore;
using OneHR.Models.Company;
using static OneHR.Models.Master.Deals;
using static OneHR.Models.Master.Master;

namespace OneHR.Models.Data
{
    public class ApplicationDbContext : DbContext
    {
        private readonly IConfiguration _configuration;

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, IConfiguration configuration)
            : base(options)
        {
            _configuration = configuration;
        }

        public DbSet<IndustryMst> IndustryMst { get; set; }
        public DbSet<CompanyMst> CompanyMst { get; set; }
        public DbSet<CurrencyMst> CurrencyMst { get; set; }
        public DbSet<LanguageMst> LanguageMst { get; set; }
        public DbSet<CountryMst> CountryMst { get; set; }
        public DbSet<StateMst> StateMst { get; set; }
        public DbSet<CityMst> CityMst { get; set; }
        public DbSet<DEALPIPELINEMst> DEALPIPELINEMst { get; set; }
        public DbSet<DealStatusMst> DealStatusMst { get; set; }
        public DbSet<ProjectMst> ProjectMst { get; set; }
        public DbSet<SourceMst> SourceMst { get; set; }
        public DbSet<PriorityMst> PriorityMst { get; set; }
        public DbSet<Tags> Tags { get; set; }
        public DbSet<Employee> Employee { get; set; }
        public DbSet<Designation> Designation { get; set; }
        public DbSet<Department> Department { get; set; }
        public DbSet<Master.Master.Clients> Clients { get; set; }
        public DbSet<RoleMaster> RoleMaster { get; set; }
        public DbSet<Assets> Assets { get; set; }
        public DbSet<Brands> Brands { get; set; }
        public DbSet<AssetsType> AssetsType { get; set; }
        public DbSet<Status> Status { get; set; }
        public DbSet<TeamMembers> TeamMembers { get; set; }
        public DbSet<TaskMst> TaskMst { get; set; }
        public DbSet<PromotionTbl> PromotionTbl { get; set; }
        public DbSet<Company.Company.AddCompany> Company { get; set; }
        public DbSet<TicketCategory> TicketCategory { get; set; }
        public DbSet<ITEmployeeDto> ITEmployeeDto { get; set; }
        public DbSet<TicketStatus> TicketStatus { get; set; }
        public DbSet<UserTbl> UserTbl { get; set; }
        public DbSet<Grade> Grade { get; set; }

        public DbSet<TrainingType> TrainingType { get; set; }
        public DbSet<Trainer> Trainer { get; set; }
        public DbSet<GoalType> GoalType { get; set; }
        public DbSet<Shifts> Shifts { get; set; }
        public DbSet<Designations> Designations { get; set; }
        public DbSet<Attendance> Attendance { get; set; }
    }
}
