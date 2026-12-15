using RecipeApp.Models;

namespace RecipeApp.Repositories.Interfaces;

public interface IRecipeRepository
{
    Task<List<Recipe>> GetAllAsync(string? search, int? categoryId);

    Task<Recipe?> GetByIdAsync(int id);

    Task AddAsync(Recipe recipe);

    Task UpdateAsync(Recipe recipe);

    Task DeleteAsync(Recipe recipe);
    
    Task<List<Recipe>> GetByUserIdAsync(int userId);
    
    Task<List<Recipe>> GetAllForAdminAsync();
}