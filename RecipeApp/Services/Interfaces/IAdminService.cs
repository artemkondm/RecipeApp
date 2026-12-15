using RecipeApp.DTOs.Admin;

namespace RecipeApp.Services.Interfaces;

public interface IAdminService
{
    Task<List<AdminUserResponse>> GetUsersAsync();
    Task<AdminUserResponse?> GetUserByIdAsync(int id);
    Task ChangeUserRoleAsync(int id, string role, int currentUserId);
    Task SetUserBlockedAsync(int id, bool isBlocked, int currentUserId);
    Task DeleteUserAsync(int id, int currentUserId);
}