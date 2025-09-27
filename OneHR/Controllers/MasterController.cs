using HROne.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OneHR.Models;
using OneHR.Models.Company;
using OneHR.Models.Data;
using static OneHR.Models.Master.Deals;
using static OneHR.Models.Master.Master;

namespace OneHR.Controllers
{
    public class MasterController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public MasterController(ILogger<BaseController> logger, IConfiguration configuration, ApplicationDbContext context)
            : base(logger, configuration)
        {
            _context = context;
        }

        //AUTHOR - Santosh Dash

        [HttpGet]
        public async Task<IActionResult> GetIndustries()
        {
            var industries = await _context.Set<IndustryMst>()
                .FromSqlRaw("EXEC SP_GetIndustryList")
                .ToListAsync();

            return Json(industries);
        }

        [HttpGet]
        public async Task<IActionResult> GetCompanies()
        {
            var companies = await _context.Set<CompanyMst>()
                .FromSqlRaw("EXEC SP_GetCompanyList")
                .ToListAsync();

            return Json(companies);
        }

        [HttpGet]
        public async Task<IActionResult> GetCurrencies()
        {
            var currencies = await _context.Set<CurrencyMst>()
                .FromSqlRaw("EXEC SP_GetCurrencyList")
                .ToListAsync();

            return Json(currencies);
        }

        [HttpGet]
        public async Task<IActionResult> GetLanguages()
        {
            var languages = await _context.Set<LanguageMst>()
                .FromSqlRaw("EXEC SP_GetLanguageList")
                .ToListAsync();

            return Json(languages);
        }

        // Country
        [HttpGet]
        public async Task<IActionResult> GetCountries()
        {
            var countries = await _context.Set<CountryMst>()
                .FromSqlRaw("EXEC SP_GetCountryList")
                .ToListAsync();

            return Json(countries);
        }

        // State 
        [HttpGet]
        public async Task<IActionResult> GetStates(int countryId)
        {
            var states = await _context.Set<StateMst>()
                .FromSqlRaw("EXEC SP_GetStateList @p0", countryId)
                .ToListAsync();

            return Json(states);
        }

        // City
        [HttpGet]
        public async Task<IActionResult> GetCities(int stateId)
        {
            var cities = await _context.Set<CityMst>()
                .FromSqlRaw("EXEC SP_GetCityList @p0", stateId)
                .ToListAsync();

            return Json(cities);
        }

        // GetPipeline
        [HttpGet]
        public async Task<IActionResult> GetDealPipelines()
        {
            var pipeline = await _context.Set<DEALPIPELINEMst>()
                .FromSqlRaw("EXEC SP_DealPipelineList")
                .ToListAsync();

            return Json(pipeline);
        }

        // GetDealStatus
        [HttpGet]
        public async Task<IActionResult> GetDealStatus()
        {
            var dealstatus = await _context.Set<DealStatusMst>()
                .FromSqlRaw("EXEC SP_GetDealStatusList")
                .ToListAsync();

            return Json(dealstatus);
        }

        // GetProjects
        [HttpGet]
        public async Task<IActionResult> GetProjects()
        {
            var projects = await _context.Set<ProjectMst>()
                .FromSqlRaw("EXEC SP_GetMasterProjectList")
                .ToListAsync();

            return Json(projects);
        }

        // GetSources
        [HttpGet]
        public async Task<IActionResult> GetSources()
        {
            var sources = await _context.Set<SourceMst>()
                .FromSqlRaw("EXEC SP_GetSourceList")
                .ToListAsync();

            return Json(sources);
        }

        // GetPriorities
        [HttpGet]
        public async Task<IActionResult> GetPriorities()
        {
            var priorities = await _context.Set<PriorityMst>()
                .FromSqlRaw("EXEC SP_GetPriorityList")
                .ToListAsync();

            return Json(priorities);
        }

        // GetTags
        [HttpGet]
        public async Task<IActionResult> GetTags()
        {
            var tags = await _context.Set<Tags>()
                .FromSqlRaw("EXEC SP_GetTagsList")
                .ToListAsync();

            return Json(tags);
        }

        // GetDesignation
        [HttpGet]
        public async Task<IActionResult> GetDesignation()
        {
            var priorities = await _context.Set<Designation>()
                .FromSqlRaw("EXEC SP_GetDesignationList")
                .ToListAsync();

            return Json(priorities);
        }

        //GetDepartment
        [HttpGet]
        public async Task<IActionResult> GetDepartment()
        {
            try
            {
                var priorities = await _context.Set<Department>()
               .FromSqlRaw("EXEC SP_GetDepartmentList")
               .ToListAsync();

                return Json(priorities);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching clients");
                return StatusCode(500, "Internal server error while fetching clients.");
            }
 
        }
        
        [HttpGet]
        public async Task<IActionResult> GetGradeList()
        
        {
            try
            {
                var priorities = await _context.Set<Grade>()
               .FromSqlRaw("EXEC SP_GetGradeList")
               .ToListAsync();

                return Json(priorities);
            }
            catch (Exception ex)
            {
                return null;
            }

        }

        //GetEmployee 
        [HttpGet]
        public async Task<IActionResult> GetEmployee()
        {
            try
            {
                // Fetch only Id and UserName where IsActive = true
                var employees = await _context.Employee
                    .Where(e => e.IsActive == true)
                    .Select(e => new
                    {
                        id = e.Id,
                        username = (e.FirstName ?? "") + " " + (e.LastName ?? "")

                    })
                    .ToListAsync();

                return Json(employees);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }  
        // GetClients
        [HttpGet]
        public async Task<IActionResult> GetClients()
        {
            try
            {
                var clients = await _context.Set<Clients>()
                .FromSqlRaw("EXEC SP_GetClientList")
                .ToListAsync();

                return Json(clients);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching clients");
                return StatusCode(500, "Internal server error while fetching clients.");
            }
        }

        // GetCompanies
        [HttpGet]
        public async Task<IActionResult> GetCompanyCode()
        {
            try
            {
                var companies = await _context.Set<CompanyMst>()
                .FromSqlRaw("EXEC SP_GetCompanyCodeList")
                .ToListAsync();

                return Json(companies);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching companies");
                return StatusCode(500, "Internal server error while fetching companies.");
            }
        }
        // GetRoleMasters
        [HttpGet]
        public async Task<IActionResult> GetRoleMasters()
        {
            try
            {
                var RoleMaster = await _context.Set<RoleMaster>()
                .FromSqlRaw("EXEC SP_GetRoleMasterList")
                .ToListAsync();

                return Json(RoleMaster);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching RoleMaster");
                return StatusCode(500, "Internal server error while fetching RoleMaster.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetAssets()
        {
            var priorities = await _context.Set<Assets>()
                .FromSqlRaw("EXEC sp_GetAssets")
                .ToListAsync();

            return Json(priorities);
        }

        [HttpGet]
        public async Task<IActionResult> GetBrands()
        {
            var priorities = await _context.Set<Brands>()
                .FromSqlRaw("EXEC sp_GetBrands")
                .ToListAsync();

            return Json(priorities);
        }

        [HttpGet]
        public async Task<IActionResult> GetAssetsType()
        {
            try
            {
                var priorities = await _context.Set<AssetsType>()
               .FromSqlRaw("EXEC Sp_GetAssetsType")
               .ToListAsync();
                return Json(priorities);
            }

            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching clients");
                return StatusCode(500, "Internal server error while fetching clients.");
            }
        }

        //GetStatus
        [HttpGet]
        public async Task<IActionResult> GetStatus()
        {
            var Statuss = await _context.Set<Status>()
                .FromSqlRaw("EXEC sp_GetStatus")
                .ToListAsync();

            return Json(Statuss);
        }

        //Get Team Members
        public async Task<IActionResult> GetTeamMember()
        {
            var Teammember = await _context.Set<TeamMembers>()
                .FromSqlRaw("EXEC sp_GetTeamMember")
                .ToListAsync();

            return Json(Teammember);
        }

        //Get Team Lead
        [HttpGet]
        public async Task<IActionResult> GetTeamLead()
        {
            var Teamlead = await _context.Set<TeamMembers>()
                .FromSqlRaw("EXEC sp_GetTeamLead")
                .ToListAsync();
            return Json(Teamlead);
        }

        //Get Project Manager
        [HttpGet]
        public async Task<IActionResult> GetManager()
        {
            var manager = await _context.Set<TeamMembers>()
                .FromSqlRaw("EXEC sp_GetProjectManager")
                .ToListAsync();
            return Json(manager);
        }

        [HttpGet]
        public async Task<IActionResult> GetHolidayList()
        {
            var priorities = await _context.Set<Holiday>()
                .FromSqlRaw("EXEC SP_GetHolidayList")
                .ToListAsync();

            return Json(priorities);
        }
        [HttpGet]
        public IActionResult GetDesignationByDepartment(int departmentId)
        {
            // Fetch designations for the given department
            var designations = _context.Designation
                                       .Where(d => d.DepartmentId == departmentId)
                                       .Select(d => new
                                       {
                                           id = d.Id,
                                           designationName = d.DesignationName
                                       })
                                       .ToList();

            return Ok(designations);
        }

        [HttpPost]
        public ActionResult SaveBrand(string BrandName)
        {
            if (string.IsNullOrWhiteSpace(BrandName))
            {
                return Json(new { success = false, message = "Brand name is required." });
            }

            // prevent duplicate
            if (_context.Brands.Any(b => b.BrandName.ToLower() == BrandName.Trim().ToLower() && b.IsActive))
            {
                return Json(new { success = false, message = "Brand already exists." });
            }

            var brand = new Brands
            {
                BrandName = BrandName.Trim(),
                IsActive = true,
                CreatedOn = DateTime.Now
            };

            _context.Brands.Add(brand);
            _context.SaveChanges();

            return Json(new { success = true, message = "Brand added", brandId = brand.BrandId });
        }

        [HttpGet]
        public async Task<IActionResult> GetTrainingType()
        {
            var priorities = await _context.Set<TrainingType>()
                .FromSqlRaw("EXEC SP_GetTrainingType")
                .ToListAsync();

            return Json(priorities);
        }

        [HttpGet]
        public IActionResult GetCompanyNameByPromotion(int promotionId)
        {
            try
            {
                // Fetch only the company name
                var companyName = (from p in _context.PromotionTbl
                                   join c in _context.Company
                                   on p.CompanyCode equals c.CompanyCode
                                   where p.Id == promotionId
                                   select c.Name).FirstOrDefault();

                return Json(new { CompanyName = companyName ?? "Company" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching company name for promotionId {promotionId}", promotionId);
                return StatusCode(500, "Internal server error while fetching company name.");
            }
        }
        public async Task<IActionResult> GetITEmployee()
        {
            try
            {
                var employees = await _context.Set<ITEmployeeDto>()
                    .FromSqlRaw("EXEC sp_GetITEmployee")
                    .ToListAsync();

                return Json(employees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching IT employees");
                return StatusCode(500, "Internal server error while fetching employees.");
            }
        } 
        public async Task<IActionResult> GetTicketCategory()
        {
            var priorities = await _context.Set<TicketCategory>()
                .FromSqlRaw("EXEC sp_GetTicketCategory")
                .ToListAsync();

            return Json(priorities);
        }

        [HttpGet]
        public IActionResult GetTicketStatus()
        {
            var statuses = _context.TicketStatus
                .Where(s => s.IsActive)
                 .OrderBy(e => e.TStatusName)
                .Select(s => new
                {
                    id = s.Id,
                    name = s.TStatusName
                })

                .ToList();

            return Json(statuses);
        } 
        [HttpGet]
        public IActionResult GetEmployeeIdName()
        {
            var employees = (from e in _context.Employee
                             join d in _context.Department on e.DepartmentId equals d.Id into deptJoin
                             from d in deptJoin.DefaultIfEmpty()
                             join des in _context.Designation on e.DesignationId equals des.Id into desigJoin
                             from des in desigJoin.DefaultIfEmpty()
                             where e.Id > 0
                             orderby e.FirstName, e.LastName
                             select new
                             {
                                 id = e.Id,
                                 name = (e.FirstName ?? "") + " " + (e.LastName ?? ""),
                                 image = e.EmployeeProfile,
                                 departmentId = e.DepartmentId,
                                 designationId = e.DesignationId,
                                 department = d.DepartmentName,       // name
                                 designation = des.DesignationName    // name
                             }).ToList();

            return Json(employees);
        }

        [HttpGet]
        public IActionResult GetTrainerIdName()
        {
            var trainers = _context.Trainer
                .Where(t => t.Id > 0)  
                .Select(t => new
                {
                    id = t.Id,
                    name = (t.FirstName ?? "") + " " + (t.LastName ?? "")
                })
                .OrderBy(e => e.name)
                .ToList();

            return Json(trainers);
        }

        //GetEmployee 
        [HttpGet]
        public async Task<IActionResult> GetGoalType()
        {
            try
            {
                // Fetch only Id and UserName where IsActive = true
                var GoalType = await _context.GoalType
                    .Where(e => e.IsActive == true)
                     .OrderBy(e => e.GoalName)
                    .Select(e => new
                    {
                        id = e.ID,
                        goalName = e.GoalName

                    })
                    .ToListAsync();

                return Json(GoalType);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }


        [HttpGet]
        public async Task<IActionResult> GetShift()
        {
            try
            {
                var Shifts = await _context.Set<Shifts>()
                .FromSqlRaw("EXEC SP_GetShiftMastList")
                .ToListAsync();

                return Json(Shifts);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching Shifts");
                return StatusCode(500, "Internal server error while fetching RoleMaster.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetEmployeeShift(int employeeId)
        {
            try
            {
                var empShift = await (from e in _context.Employee
                                      join s in _context.Shifts on e.ShiftId equals s.Id
                                      where e.Id == employeeId && e.IsActive == true
                                      select new
                                      {
                                          shiftId = s.Id,
                                          shiftName = s.ShiftName
                                      }).FirstOrDefaultAsync();

                if (empShift == null)
                    return Json(new { shiftId = 0, shiftName = "No Shift Assigned" });

                return Json(empShift);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}
