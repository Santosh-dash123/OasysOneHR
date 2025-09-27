using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using System.Net;

namespace OneHR.Models
{
    public class EmailService
    {
        private readonly EmailSettings _settings;

        public EmailService(IOptions<EmailSettings> options)
        {
            _settings = options.Value;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string message , string senderName)
        {
            var email = new MimeMessage();
            email.From.Add(new MailboxAddress(  senderName, _settings.SenderEmail));
            email.To.Add(MailboxAddress.Parse(toEmail));
            email.Subject = subject;

            // Encode the message to handle line breaks and prevent raw HTML injection
            string safeMessage = WebUtility.HtmlEncode(message).Replace("\n", "<br>");

            // Modern HTML email design
            string htmlBody = $@"
            <html>
            <head>
                <style>
                    body {{
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #f0f2f5;
                        margin: 0;
                        padding: 0;
                    }}
                    .container {{
                        max-width: 650px;
                        margin: 40px auto;
                        background-color: #ffffff;
                        border-radius: 12px;
                        overflow: hidden;
                        box-shadow: 0 6px 20px rgba(0,0,0,0.08);
                        border-top: 8px solid #6c63ff;
                    }}
                    .header {{
                        background: linear-gradient(90deg, #6c63ff, #5a52d4);
                        color: #ffffff;
                        padding: 11px 0px;
                        text-align: center;
                        font-size: 26px;
                        font-weight: bold;
                    }}
                    .subheader {{
                        text-align: center;
                        font-size: 18px;
                        color: #555;
                        margin-top: 5px;
                    }}
                    .content {{
                        padding: 11px 0px;
                        font-size: 16px;
                        color: #333;
                        line-height: 1.7;
                    }}
                    .highlight {{
                        background-color: #f3f4ff;
                        padding: 20px;
                        border-left: 5px solid #6c63ff;
                        border-radius: 6px;
                        margin: 20px 0;
                    }}
                    .button {{
                        display: inline-block;
                        background-color: #6c63ff;
                        color: #fff !important;
                        text-decoration: none;
                        padding: 12px 28px;
                        border-radius: 6px;
                        font-weight: bold;
                        margin-top: 20px;
                        text-align: center;
                    }}
                    .conclusion {{
                        font-size: 16px;
                        font-weight: bold;
                        color: #6c63ff;
                        text-align: center;
                        margin-top: 25px;
                    }}
                    .footer {{
                        text-align: center;
                        font-size: 12px;
                        color: #999;
                        padding: 20px;
                        border-top: 1px solid #eee;
                    }}
                </style>
            </head>
            <body>
                <div class='container'>
                    <div class='header'>OneHR Notification</div>
                    <div class='subheader'>Important Update from OneHR</div>
                    <div class='content'>
                        <div class='highlight'>
                            {safeMessage}
                        </div> 
                    </div>
                    <div class='conclusion'>
                        Thank you for your attention.<br/>
                        Best Regards,<br/>
                        {senderName},<br/>
                        Oasys Tech Solutions Private Limited
                    </div>
                    <div class='footer'>
                        &copy; {DateTime.Now.Year} OneHR. All rights reserved.
                    </div>
                </div>
            </body>
            </html>";

            var builder = new BodyBuilder
            {
                HtmlBody = htmlBody
            };
            email.Body = builder.ToMessageBody();

            using var smtp = new SmtpClient();

            try
            {
                await smtp.ConnectAsync(_settings.SmtpServer, _settings.Port, SecureSocketOptions.StartTls);
                await smtp.AuthenticateAsync(_settings.SenderEmail, _settings.Password);
                await smtp.SendAsync(email);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Email sending failed: {ex.Message}");
                throw;
            }
            finally
            {
                await smtp.DisconnectAsync(true);
            }
        }
    }
}
