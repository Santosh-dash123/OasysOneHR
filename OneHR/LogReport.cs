namespace OneHR
{

    using System;
    using System.Diagnostics;
    using System.IO;
    using System.Text;

    public static class LogReport
    {
        private static readonly string logFilePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "ErrorLog.txt");

        public static void LogException(Exception ex)
        {
            try
            {
                StringBuilder log = new StringBuilder();

                log.AppendLine("()()()()()()()()()()()()()()()()()() Exception Log ()()()()()()()()()()()()()()()()()()");
                log.AppendLine($"Date/Time: {DateTime.Now}");
                log.AppendLine($"Error Message: {ex.Message}");
                log.AppendLine($"Source: {ex.Source}");
                log.AppendLine($"TargetSite: {ex.TargetSite}");

                // Get detailed stack trace with file & line numbers
                StackTrace trace = new StackTrace(ex, true);
                foreach (StackFrame frame in trace.GetFrames())
                {
                    log.AppendLine($"File: {frame.GetFileName()}");
                    log.AppendLine($"Method: {frame.GetMethod()}");
                    log.AppendLine($"Line: {frame.GetFileLineNumber()}");
                }

                //log.AppendLine("Stack Trace:");
                //log.AppendLine(ex.StackTrace);
                log.AppendLine("()()()()()()()()()()()()()()()()()() -END- ()()()()()()()()()()()()()()()()()()");
                log.AppendLine();

                // Save to file
                File.AppendAllText(logFilePath, log.ToString());
            }
            catch
            {
                // In case logging itself fails
                Console.WriteLine("Failed to log exception.");
            }
        }
    }
}
