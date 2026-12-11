using RecipeApp.DTOs.Favorites;

namespace RecipeApp.Services.Interfaces;

public interface IFavoriteService
{
    Task<List<FavoriteResponse>> GetMyFavoritesAsync(int userId);
    Task<bool> AddAsync(int userId, int recipeId);
    Task<bool> DeleteAsync(int userId, int recipeId);
}