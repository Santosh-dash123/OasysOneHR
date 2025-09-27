namespace OneHR.Models.Clients
{
    public class Clients
    {
        public class AddClient
        {
            public string FirstName { get; set; }
            public string LastName { get; set; }
            public string PhoneNumber { get; set; }
            public string EmailId { get; set; }
            public string YearOfEstablishment { get; set; }
            public string PANCARD { get; set; }
            public string GSTNO { get; set; }
            public object CompanyLogo { get; set; }
            public string CompanyName { get; set; }
            public string Password { get; set; }
            public DateTime CreatedOn { get; set; }
            public string CreatedBy { get; set; }
          
            public bool IsActive { get; set; }

        }

        public class EditClient
        {
            public string FirstName { get; set; }
            public string LastName { get; set; }
            public string PhoneNumber { get; set; }
            public string EmailId { get; set; }
            public string YearOfEstablishment { get; set; }
            public string PANCARD { get; set; }
            public string GSTNO { get; set; }
            public object CompanyLogo { get; set; }
            public string CompanyName { get; set; }
            public string Password { get; set; }
            
            public DateTime ModifiedOn { get; set; }
            public string ModifiedBy { get; set; }
            public bool IsActive { get; set; }

        }
                
    }
}
