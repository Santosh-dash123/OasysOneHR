using System.Data;
using System.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using OneHR.Models;

namespace OneHR.Controllers
{
    public class AssetsController : BaseController
    {  
        public AssetsController(ILogger<BaseController> logger, IConfiguration configuration)
           : base(logger, configuration)
        {
        }

        #region-----------------Asset_categories_Details------------------------
        public IActionResult Asset_categories()
        {
            var Assets = FetchAssets();
            ViewBag.TotalCategories = Assets.Count;
            ViewBag.TotalBrands = Assets.Select(a => a.BrandId).Distinct().Count();
            ViewBag.ActiveCategories = Assets.Count(a => a.Status == "Active");
            ViewBag.InactiveCategories = Assets.Count(a => a.Status == "Inactive");
            return View(Assets);
        }

        [HttpGet]
        public IActionResult ViewAsset(int id)
        {
            var asset = FetchAssets(id).FirstOrDefault();
            if (asset == null)
                return Json(null);

            return Json(asset);
        }

        [HttpPost]
        public IActionResult SaveAsset(Assets data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_AssetIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@AssetId", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CategoryName", (object?)data.CategoryName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@BrandId", (object?)data.BrandId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Asset saved successfully!",
                    "UPDATE" => "Asset updated successfully!",
                    "DELETE" => "Asset deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving asset." });
            }
        }

        private List<Assets> FetchAssets(int? id = null)
        {
            var assets = new List<Assets>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetAssetList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@AssetId", (object?)id ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        assets.Add(new Assets
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            CategoryName = reader["CategoryName"]?.ToString(),
                            BrandId = reader["BrandId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["BrandId"]) : null,
                            BrandName = reader["BrandName"]?.ToString(),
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

            return assets;
        }
        #endregion 

        #region-----------------AssetsType_Details------------------------
        public IActionResult AssetsType(string sortBy = null)
        {
            var assetsTypes = FetchAssetsTypes(null, sortBy?.ToUpper());
            ViewBag.TotalAssetTypes = assetsTypes.Count;
            ViewBag.TotalBrands = assetsTypes.Select(a => a.BrandId).Distinct().Count();
            ViewBag.ActiveAssets = assetsTypes.Count(a => a.Status == "Active");
            ViewBag.InactiveAssets = assetsTypes.Count(a => a.Status == "Inactive");
            return View(assetsTypes);
        }


        //for getting sorting list from SP
        public IActionResult AssetsTypelist(string sortBy = null)
        {
            var assetsTypes = FetchAssetsTypes(null, sortBy?.ToUpper());
            return Json(assetsTypes); // plain JSON list
        }



        [HttpGet]
        public IActionResult ViewAssetsType(int id)
        {
            var assetType = FetchAssetsTypes(id).FirstOrDefault();
            if (assetType == null)
                return Json(null);

            return Json(assetType);
        }
        [HttpPost]
        public IActionResult SaveAssetsType(AssetsType data, IFormFile? AssetImage)
        {
            var companyCode = HttpContext.Session.GetString("CompanyCode"); // get session
            try
            {
               

                string imagePath = data.ImagePath;

                // Handle image upload
                if (AssetImage != null && AssetImage.Length > 0)
                {
                    var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                    if (!Directory.Exists(uploadDir))
                        Directory.CreateDirectory(uploadDir);

                    string fileName = Guid.NewGuid().ToString() + Path.GetExtension(AssetImage.FileName);
                    string fullPath = Path.Combine(uploadDir, fileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        AssetImage.CopyTo(stream);
                    }

                    imagePath = "/uploads/" + fileName;
                }

                data.CompanyCode = companyCode;

                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_AssetsTypeIUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@AssetsTypeId", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetId", (object?)data.AssetId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@BrandId", (object?)data.BrandId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetCategory", (object?)data.AssetCategory ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetName", (object?)data.AssetName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@BrandName", (object?)data.BrandName ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@PurchaseDate", (object?)data.PurchaseDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Warranty", (object?)data.Warranty ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@FromDate", (object?)data.FromDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ToDate", (object?)data.ToDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Amount", (object?)data.Amount ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ImagePath", (object?)imagePath ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Status", (object?)data.Status ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Asset saved successfully!",
                    "UPDATE" => "Asset updated successfully!",
                    "DELETE" => "Asset deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message, imagePath }); // <-- Return imagePath to view if needed
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving Asset Type." });
            }
        }



        private List<AssetsType> FetchAssetsTypes(int? assetsTypeId = null, string? sortBy = null)
        {
            var assetTypes = new List<AssetsType>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetAssetsTypeList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@AssetsTypeId", (object?)assetsTypeId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        assetTypes.Add(new AssetsType
                        {
                           ID  = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                           AssetId = reader["AssetId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["AssetId"]) : null,
                            BrandId = reader["BrandId"] != DBNull.Value ? (int?)Convert.ToInt32(reader["BrandId"]) : null,
                            AssetCode = reader["AssetCode"]?.ToString(),
                            AssetCategory = reader["AssetCategory"]?.ToString(),
                            AssetName = reader["AssetName"]?.ToString(),
                            BrandName = reader["BrandName"]?.ToString(),
                            CompanyCode = reader["CompanyCode"]?.ToString(),
                            PurchaseDate = reader["PurchaseDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["PurchaseDate"]) : null,
                            Warranty = reader["Warranty"]?.ToString(),
                            FromDate = reader["FromDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["FromDate"]) : null,
                            ToDate = reader["ToDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ToDate"]) : null,
                            Amount = reader["Amount"] != DBNull.Value ? (decimal?)Convert.ToDecimal(reader["Amount"]) : null,
                            ImagePath = reader["ImagePath"]?.ToString(),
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

            return assetTypes;
        }




        #endregion
         
        #region-----------------Assigned_Assets_Details------------------------
        public IActionResult Assigned_Assets(string sortBy = null)
        {
            var assignedAssets = FetchAssignedAssets(null, sortBy?.ToUpper()); 
            return View(assignedAssets);
        }


        //for getting sorting list from SP
        public IActionResult Assigned_AssetSorting(string sortBy = null)
        {
            var assigned_AssetSorting = FetchAssignedAssets(null, sortBy?.ToUpper());
            return Json(assigned_AssetSorting); // plain JSON list
        }


        [HttpGet]
        public IActionResult ViewAssignedAsset(int id)
        {
            var assignedAsset = FetchAssignedAssets(id).FirstOrDefault();
            if (assignedAsset == null)
                return Json(null);

            return Json(assignedAsset);
        }

        [HttpPost]
        public IActionResult SaveAssignedAsset(EmpAssignedAsset data)
        {
            try
            {
                using (var conn = new SqlConnection(_connectionString))
                using (var cmd = new SqlCommand("SP_EmpAssignedAsset_IUD", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@AssignedId", (object?)data.ID ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@EmpId", (object?)data.EmpId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetsTypeId", (object?)data.AssetsTypeId ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetCode", (object?)data.AssetCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CompanyCode", (object?)data.CompanyCode ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssetDescription", (object?)data.AssetDescription ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@AssignedDate", (object?)data.AssignedDate ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@CreatedBy", (object?)data.CreatedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@ModifiedBy", (object?)data.ModifiedBy ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Action", data.Action ?? "");

                    conn.Open();
                    cmd.ExecuteNonQuery();
                }

                string message = data.Action switch
                {
                    "INSERT" => "Asset assigned successfully!",
                    "UPDATE" => "Assigned asset updated successfully!",
                    "DELETE" => "Assigned asset deleted successfully!",
                    _ => "Operation completed!"
                };

                return Json(new { success = true, message });
            }
            catch (Exception ex)
            {
                LogReport.LogException(ex);
                return Json(new { success = false, message = "Error while saving assigned asset." });
            }
        }

        private List<EmpAssignedAsset> FetchAssignedAssets(int? assignedId = null, string? sortBy = null)
        {
            var assets = new List<EmpAssignedAsset>();

            using (var con = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand("SP_GetAssignedAssetList", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@AssignedId", (object?)assignedId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@SortBy", (object?)sortBy ?? DBNull.Value);

                con.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        assets.Add(new EmpAssignedAsset
                        {
                            ID = reader["ID"] != DBNull.Value ? Convert.ToInt32(reader["ID"]) : 0,
                            EmpId = reader["EmpId"] != DBNull.Value ? Convert.ToInt32(reader["EmpId"]) : 0,
                            UserName = reader["UserName"]?.ToString(),
                            AssetsTypeId = reader["AssetsTypeId"] != DBNull.Value ? Convert.ToInt32(reader["AssetsTypeId"]) : 0,
                            AssetName = reader["AssetName"]?.ToString(),
                            ImagePath = reader["ImagePath"]?.ToString(),
                            AssetCode = reader["AssetCode"]?.ToString(),
                            CompanyCode = reader["CompanyCode"]?.ToString(),
                            AssetDescription = reader["AssetDescription"]?.ToString(),
                            AssignedDate = reader["AssignedDate"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["AssignedDate"]) : null,
                            CreatedBy = reader["CreatedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["CreatedBy"]) : null,
                            CreatedOn = reader["CreatedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["CreatedOn"]) : null,
                            ModifiedBy = reader["ModifiedBy"] != DBNull.Value ? (int?)Convert.ToInt32(reader["ModifiedBy"]) : null,
                            ModifiedOn = reader["ModifiedOn"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(reader["ModifiedOn"]) : null,
                            IsActive = reader["IsActive"] != DBNull.Value && Convert.ToBoolean(reader["IsActive"])
                        });
                    }
                }
            }

             return assets;
        }

        #endregion

    
    }
}
