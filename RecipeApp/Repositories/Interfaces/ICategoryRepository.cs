using RecipeApp.Models;

namespace RecipeApp.Repositories.Interfaces;

public interface ICategoryRepository
{
    Task<Category?> GetByIdAsync(int categoryId);
}