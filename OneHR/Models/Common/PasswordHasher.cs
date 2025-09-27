using System.Text;

namespace OneHR.Models.Common
{
    public static class PasswordHasher
    {
        public static string Encode(string plainText)
        {
            if (string.IsNullOrEmpty(plainText))
                return string.Empty;
            var plainTextBytes = Encoding.UTF8.GetBytes(plainText);
            return Convert.ToBase64String(plainTextBytes);
        }

        public static string Decode(string encodedText)
        {
            if (string.IsNullOrEmpty(encodedText))
                return string.Empty;
            var base64Bytes = Convert.FromBase64String(encodedText);
            return Encoding.UTF8.GetString(base64Bytes);
        }
    }
}
