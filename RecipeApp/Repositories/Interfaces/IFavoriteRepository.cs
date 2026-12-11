using RecipeApp.Models;

namespace RecipeApp.Repositories.Interfaces;

public interface IFavoriteRepository
{
    Task<List<Favorite>> GetByUserIdAsync(int userId);
    Task<bool> ExistsAsync(int userId, int recipeId);
    Task AddAsync(Favorite favorite);
    Task DeleteAsync(Favorite favorite);
    Task<Favorite?> GetAsync(int userId, int recipeId);
}