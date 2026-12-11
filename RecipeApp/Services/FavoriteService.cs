using RecipeApp.DTOs.Favorites;
using RecipeApp.Models;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class FavoriteService : IFavoriteService
{
    private readonly IFavoriteRepository _favoriteRepository;
    private readonly IRecipeRepository _recipeRepository;

    public FavoriteService(
        IFavoriteRepository favoriteRepository,
        IRecipeRepository recipeRepository)
    {
        _favoriteRepository = favoriteRepository;
        _recipeRepository = recipeRepository;
    }

    public async Task<List<FavoriteResponse>> GetMyFavoritesAsync(int userId)
    {
        var favorites = await _favoriteRepository.GetByUserIdAsync(userId);
        return favorites.Select(f => new FavoriteResponse
        {
            RecipeId = f.RecipeId,
            Title = f.Recipe.Title,
            Image = f.Recipe.Image,
            CategoryName = f.Recipe.Category.Name,
            AuthorName = f.Recipe.User.Name,
            DateAdded = f.DateAdded
        }).ToList();
    }

    public async Task<bool> AddAsync(int userId, int recipeId)
    {
        var recipe = await _recipeRepository.GetByIdAsync(recipeId);
        if (recipe == null)
            return false;

        var exists = await _favoriteRepository.ExistsAsync(userId, recipeId);
        if (exists)
            return false;

        var favorite = new Favorite
        {
            UserId = userId,
            RecipeId = recipeId
        };

        await _favoriteRepository.AddAsync(favorite);
        return true;
    }

    public async Task<bool> DeleteAsync(int userId, int recipeId)
    {
        var favorite = await _favoriteRepository.GetAsync(userId, recipeId);
        if (favorite == null)
            return false;

        await _favoriteRepository.DeleteAsync(favorite);
        return true;
    }
}