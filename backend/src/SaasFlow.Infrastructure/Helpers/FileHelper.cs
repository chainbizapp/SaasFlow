using System.IO;

namespace SaasFlow.Infrastructure.Helpers;

public static class FileHelper
{
    /// <summary>
    /// Moves a file to a new location, creating the destination directory if it doesn't exist.
    /// </summary>
    /// <param name="sourceFilePath">The full path of the file to move.</param>
    /// <param name="destinationFilePath">The full path of the new file location.</param>
    /// <param name="overwrite">Whether to overwrite the destination file if it exists.</param>
    public static void MoveFile(string sourceFilePath, string destinationFilePath, bool overwrite = false)
    {
        if (!File.Exists(sourceFilePath))
        {
            throw new FileNotFoundException($"Source file not found: {sourceFilePath}");
        }

        var directory = Path.GetDirectoryName(destinationFilePath);
        if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
        {
            Directory.CreateDirectory(directory);
        }

        if (overwrite && File.Exists(destinationFilePath))
        {
            File.Delete(destinationFilePath);
        }

        File.Move(sourceFilePath, destinationFilePath);
    }
}
