using RecipeApp.DTOs.Admin;
using RecipeApp.DTOs.Recipes;

namespace RecipeApp.Services.Interfaces;

public interface IAdminService
{
    Task<List<AdminUserResponse>> GetUsersAsync();
    Task<AdminUserResponse?> GetUserByIdAsync(int id);
    Task ChangeUserRoleAsync(int id, string role, int currentUserId);
    Task SetUserBlockedAsync(int id, bool isBlocked, int currentUserId);
    Task DeleteUserAsync(int id, int currentUserId);
    Task<List<RecipeResponse>> GetRecipesAsync();
    Task DeleteRecipeAsync(int id);
    Task<RecipeResponse?> UpdateRecipeAsync(int id, UpdateRecipeRequest request);
}