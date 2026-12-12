namespace RecipeApp.Services.Interfaces;

public interface IImageStorageService
{
    Task<string> SaveAsync(IFormFile file);
    Task<bool> DeleteImageAsync(int recipeId, int userId, bool isAdmin);
}