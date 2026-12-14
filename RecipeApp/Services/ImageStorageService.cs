using System.Text.RegularExpressions;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class ImageStorageService : IImageStorageService
{
    private readonly IWebHostEnvironment _environment;
    private readonly IRecipeRepository _recipeRepository;

    private const long MaxFileSize = 5 * 1024 * 1024;

    public ImageStorageService(IWebHostEnvironment environment, IRecipeRepository recipeRepository)
    {
        _environment = environment;
        _recipeRepository = recipeRepository;
    }

    public async Task<string> SaveAsync(IFormFile file)
    {
        if (file.Length == 0)
            throw new ArgumentException("Файл пустой.");

        if (file.Length > MaxFileSize)
            throw new ArgumentException("Размер изображения не должен превышать 5 МБ.");

        var extension = await GetImageExtensionAsync(file);
        var fileName = $"{Guid.NewGuid()}.{extension}";
        var imagesDirectory = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "images"
        );

        Directory.CreateDirectory(imagesDirectory);

        var filePath = Path.Combine(imagesDirectory, fileName);
        await using var stream = new FileStream(filePath, FileMode.Create);

        await file.CopyToAsync(stream);

        return $"/images/{fileName}";
    }

    private async Task<string> GetImageExtensionAsync(IFormFile file)
    {
        var pattern = @"\.(jpe?g|png)\z";
        var match = Regex.Match(file.FileName, pattern);
        if (match.Success)
        {
            return match.Groups[1].Value.ToLower();
        }

        throw new ArgumentException("Неподдерживаемый тип файла.");
    }
    
    public async Task<bool> DeleteImageAsync(
        int recipeId,
        int userId,
        bool isAdmin)
    {
        var recipe = await _recipeRepository.GetByIdAsync(recipeId);

        if (recipe == null)
            return false;

        if (!isAdmin && recipe.UserId != userId)
            return false;

        recipe.Image = null;

        await _recipeRepository.UpdateAsync(recipe);

        return true;
    }

}