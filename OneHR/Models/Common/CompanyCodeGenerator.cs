namespace OneHR.Models.Common
{
    public static class CompanyCodeGenerator
    {
        private static readonly Random _random = new Random();

        public static string GenerateCompanyCode(string companyName)
        {
            if (string.IsNullOrWhiteSpace(companyName))
                throw new ArgumentException("Company name cannot be empty.");

            // Take first 5 letters (or full name if shorter), make it uppercase
            string prefix = companyName.Length >= 5
                            ? companyName.Substring(0, 5).ToUpper()
                            : companyName.ToUpper();

            // Generate a 5-character alphanumeric random string
            string randomPart = GetRandomAlphaNumeric(5);

            return $"{prefix}-{randomPart}";
        }

        private static string GetRandomAlphaNumeric(int length)
        {
            const string chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            return new string(Enumerable.Repeat(chars, length)
                              .Select(s => s[_random.Next(s.Length)]).ToArray());
        }
    }

}
