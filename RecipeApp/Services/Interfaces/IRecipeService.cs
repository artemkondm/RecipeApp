using RecipeApp.DTOs.Recipes;

namespace RecipeApp.Services.Interfaces;

public interface IRecipeService
{
    Task<List<RecipeResponse>> GetAllAsync(
        string? search,
        int? categoryId);

    Task<RecipeResponse?> GetByIdAsync(int id);

    Task<RecipeResponse> CreateAsync(
        CreateRecipeRequest request,
        int userId);

    Task<RecipeResponse?> UpdateAsync(
        int id,
        UpdateRecipeRequest request);

    Task<bool> DeleteAsync(int id);
    
    Task<List<RecipeResponse>> GetMyRecipesAsync(int userId);
    
    Task<bool> UpdateImageAsync(int recipeId, int userId, bool isAdmin, string imagePath);
}