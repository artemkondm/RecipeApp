using RecipeApp.DTOs.Auth;
using RecipeApp.Models;

namespace RecipeApp.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponse?> RegisterAsync(RegisterRequest request);
    Task<AuthResponse?> LoginAsync(LoginRequest request);
}