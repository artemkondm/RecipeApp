using RecipeApp.DTOs.Admin;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class AdminService : IAdminService
{
    private readonly IUserRepository _userRepository;

    public AdminService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<List<AdminUserResponse>> GetUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();

        return users.Select(user => new AdminUserResponse
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role,
            IsBlocked = user.IsBlocked,
            DateRegistered = user.DateRegistered,
            RecipeCount = user.Recipes.Count
        }).ToList();
    }

    public async Task<AdminUserResponse> GetUserByIdAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) return null;

        return new AdminUserResponse
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role,
            IsBlocked = user.IsBlocked,
            DateRegistered = user.DateRegistered,
            RecipeCount = user.Recipes.Count
        };
    }

    public async Task ChangeUserRoleAsync(int userId, string role, int currentUserId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");
        
        if (userId == currentUserId) 
            throw new InvalidOperationException("You do not have permission to change this user");
        
        user.Role = role;
        
        await _userRepository.UpdateAsync(user);
    }

    public async Task SetUserBlockedAsync(int userId, bool isBlocked, int currentUserId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");
        
        if (userId == currentUserId) 
            throw new InvalidOperationException("You do not have permission to block this user");
        
        user.IsBlocked = isBlocked;
        await _userRepository.UpdateAsync(user);
    }

    public async Task DeleteUserAsync(int userId, int currentUserId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");
        
        if (userId == currentUserId)
            throw new InvalidOperationException("You do not have permission to delete this user");
        
        if (await _userRepository.HasRecipesAsync(userId))
            throw new InvalidOperationException("You cannot delete this user");
        
        await _userRepository.DeleteAsync(user);
    }
}