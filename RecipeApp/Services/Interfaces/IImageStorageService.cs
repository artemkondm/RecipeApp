namespace RecipeApp.Services.Interfaces;

public interface IImageStorageService
{
    Task<string> SaveAsync(IFormFile file);
    Task DeleteAsync(string imagePath);
}