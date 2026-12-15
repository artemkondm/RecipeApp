using RecipeApp.DTOs.Admin;
using RecipeApp.DTOs.Recipes;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class AdminService : IAdminService
{
    private readonly IUserRepository _userRepository;
    private readonly IRecipeRepository _recipeRepository;
    private readonly IImageStorageService _imageStorageService;
    private readonly IRecipeService _recipeService;

    public AdminService(
        IUserRepository userRepository,
        IRecipeRepository recipeRepository,
        IImageStorageService imageStorageService,
        IRecipeService recipeService)
    {
        _userRepository = userRepository;
        _recipeRepository = recipeRepository;
        _imageStorageService = imageStorageService;
        _recipeService = recipeService;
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
    
    public async Task<List<RecipeResponse>> GetRecipesAsync()
    {
        var recipes = await _recipeRepository.GetAllForAdminAsync();

        return recipes.Select(recipe => new RecipeResponse
        {
            Id = recipe.Id,
            Title = recipe.Title,
            Description = recipe.Description,
            Image = recipe.Image,
            CookingTime = recipe.CookingTime,
            Servings = recipe.Servings,
            DateCreated = recipe.DateCreated,
            AuthorId = recipe.UserId,
            AuthorName = recipe.User.Name,
            CategoryId = recipe.CategoryId,
            CategoryName = recipe.Category.Name,

            Ingredients = recipe.Ingredients.Select(i => new RecipeIngredientResponse
            {
                Id = i.Id,
                Name = i.Name,
                Quantity = i.Quantity,
                Unit = i.Unit
            }).ToList(),

            Steps = recipe.Steps
                .OrderBy(s => s.StepNumber)
                .Select(s => new RecipeStepResponse
                {
                    Id = s.Id,
                    StepNumber = s.StepNumber,
                    Description = s.Description,
                    Image = s.Image
                }).ToList()
        }).ToList();
    }
    
    public async Task DeleteRecipeAsync(int id)
    {
        var recipe = await _recipeRepository.GetByIdAsync(id);
        if (recipe == null)
            throw new KeyNotFoundException("Рецепт не найден.");

        var imagePaths = new List<string>();
        if (!string.IsNullOrWhiteSpace(recipe.Image))
            imagePaths.Add(recipe.Image);

        imagePaths.AddRange(
            recipe.Steps
                .Where(s => !string.IsNullOrWhiteSpace(s.Image))
                .Select(s => s.Image!)
        );

        await _recipeRepository.DeleteAsync(recipe);

        foreach (var imagePath in imagePaths)
            await _imageStorageService.DeleteAsync(imagePath);
    }
    
    public async Task<RecipeResponse?> UpdateRecipeAsync(int id, UpdateRecipeRequest request)
    {
        return await _recipeService.UpdateAsync(id, request);
    }
}