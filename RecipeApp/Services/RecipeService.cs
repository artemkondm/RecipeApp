using RecipeApp.Data;
using RecipeApp.DTOs.Recipes;
using RecipeApp.Models;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class RecipeService : IRecipeService
{
    private readonly IRecipeRepository _recipeRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IImageStorageService _imageStorageService;

    public RecipeService(
        IRecipeRepository recipeRepository,
        ICategoryRepository categoryRepository,
        IImageStorageService imageStorageService
    )
    {
        _recipeRepository = recipeRepository;
        _categoryRepository = categoryRepository;
        _imageStorageService = imageStorageService;
    }

    public async Task<List<RecipeResponse>> GetAllAsync(string? search, int? categoryId)
    {
        var recipes = await _recipeRepository.GetAllAsync(search, categoryId);
        return recipes.Select(MapToResponse).ToList();
    }

    public async Task<RecipeResponse> GetByIdAsync(int id)
    {
        var recipe = await _recipeRepository.GetByIdAsync(id);
        
        return recipe == null ? null: MapToResponse(recipe);
    }
    
    public async Task<RecipeResponse> CreateAsync(
        CreateRecipeRequest request,
        int userId)
    {
        var category = await _categoryRepository.GetByIdAsync(
            request.CategoryId);

        if (category == null)
            throw new ArgumentException("Category not found.");

        var recipe = new Recipe
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            CookingTime = request.CookingTime,
            Servings = request.Servings,
            CategoryId = request.CategoryId,
            UserId = userId,
            DateCreated = DateTime.UtcNow,
            Image = request.Image != null ? await _imageStorageService.SaveAsync(request.Image) : null,
            };
        
        recipe.Ingredients = request.Ingredients.Select(i =>
            new RecipeIngredient
            {
                Name = i.Name.Trim(),
                Quantity = i.Quantity,
                Unit = i.Unit.Trim()
            }).ToList();
            
            for (int i = 0; i < request.Steps.Count; i++){
                var step = request.Steps[i];
                var recipeStep = new RecipeStep
                {
                    Description = step.Description.Trim(),
                    StepNumber = i + 1,
                    Image = step.Image != null ? await _imageStorageService.SaveAsync(step.Image) : null
                };
                recipe.Steps.Add(recipeStep);
            }

        await _recipeRepository.AddAsync(recipe);

        var createdRecipe = await _recipeRepository.GetByIdAsync(recipe.Id);

        return MapToResponse(createdRecipe!);
    }

    public async Task<RecipeResponse?> UpdateAsync(
        int id,
        UpdateRecipeRequest request)
    {
    var recipe = await _recipeRepository.GetByIdAsync(id);
    if (recipe == null)
        return null;

    var category = await _categoryRepository.GetByIdAsync(
        request.CategoryId);
    if (category == null)
        throw new ArgumentException("Category not found.");

    recipe.Title = request.Title.Trim();
    recipe.Description = request.Description.Trim();
    recipe.CookingTime = request.CookingTime;
    recipe.Servings = request.Servings;
    recipe.CategoryId = request.CategoryId;
    
    if (request.Image != null)
    {
        var oldImage = recipe.Image;

        recipe.Image = await _imageStorageService.SaveAsync(request.Image);

        if (oldImage != null)
            await _imageStorageService.DeleteAsync(oldImage);
    }
    
    recipe.Ingredients.Clear();

    foreach (var ingredient in request.Ingredients)
    {
        recipe.Ingredients.Add(new RecipeIngredient
        {
            Name = ingredient.Name.Trim(),
            Quantity = ingredient.Quantity,
            Unit = ingredient.Unit.Trim()
        });
    }
    
    var oldSteps = recipe.Steps.ToList();
    var updatedSteps = new List<RecipeStep>();

    for (int i = 0; i < request.Steps.Count; i++)
    {
        var stepRequest = request.Steps[i];

        RecipeStep? existingStep = null;
        if (stepRequest.Id.HasValue)
        {
            existingStep = oldSteps.FirstOrDefault(
                s => s.Id == stepRequest.Id.Value);

            if (existingStep == null)
                throw new ArgumentException("Invalid step ID.");
        }

        string? imagePath = existingStep?.Image;

        if (stepRequest.Image != null)
        {
            imagePath = await _imageStorageService.SaveAsync(
                stepRequest.Image);
        }

        var updatedStep = new RecipeStep
        {
            Id = existingStep?.Id ?? 0,
            RecipeId = recipe.Id,
            Description = stepRequest.Description.Trim(),
            StepNumber = i + 1,
            Image = imagePath
        };

        updatedSteps.Add(updatedStep);
    }

    var removedSteps = oldSteps
        .Where(old => updatedSteps.All(updated => updated.Id != old.Id))
        .ToList();

    foreach (var removedStep in removedSteps)
    {
        if (removedStep.Image != null)
            await _imageStorageService.DeleteAsync(removedStep.Image);
    }

    foreach (var oldStep in oldSteps)
        recipe.Steps.Remove(oldStep);

    foreach (var updatedStep in updatedSteps)
        recipe.Steps.Add(updatedStep);

    await _recipeRepository.UpdateAsync(recipe);
    return MapToResponse(recipe);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var recipe = await _recipeRepository.GetByIdAsync(id);

        if (recipe == null)
            return false;

        await _recipeRepository.DeleteAsync(recipe);
        if (recipe.Image != null) _imageStorageService.DeleteAsync(recipe.Image);

        return true;
    }

    private static RecipeResponse MapToResponse(Recipe recipe)
    {
        return new RecipeResponse
        {
            Id = recipe.Id,
            Title = recipe.Title,
            Description = recipe.Description,
            Image = recipe.Image,
            CookingTime = recipe.CookingTime,
            Servings = recipe.Servings,
            DateCreated = recipe.DateCreated,
            AuthorName = recipe.User.Name,
            CategoryName = recipe.Category.Name,
            AuthorId = recipe.UserId,
            CategoryId = recipe.CategoryId,

            Ingredients = recipe.Ingredients.Select(i =>
                new RecipeIngredientResponse()
                {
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
        };
    }
    
    public async Task<List<RecipeResponse>> GetMyRecipesAsync(int userId)
    {
        var recipes = await _recipeRepository.GetByUserIdAsync(userId);
        return recipes.Select(MapToResponse).ToList();
    }
    
    public async Task<bool> UpdateImageAsync(int recipeId, int userId,
        bool isAdmin, string imagePath)
    {
        var recipe = await _recipeRepository.GetByIdAsync(recipeId);
        if (recipe == null)
            return false;
        if (!isAdmin && recipe.UserId != userId)
            return false;

        recipe.Image = imagePath;
        await _recipeRepository.UpdateAsync(recipe);
        return true;
    }
}