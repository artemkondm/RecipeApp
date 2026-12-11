using RecipeApp.DTOs.Categories;
using RecipeApp.Models;
using RecipeApp.Repositories.Interfaces;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<List<CategoryResponse>> GetAllAsync()
    {
        var categories = await _categoryRepository.GetAllAsync();
        return categories.Select(MapToResponse).ToList();
    }

    public async Task<CategoryResponse?> GetByIdAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        return category == null ? null : MapToResponse(category);
    }

    public async Task<CategoryResponse?> CreateAsync(CategoryRequest request)
    {
        var name = request.Name.Trim();
        var existingCategory = await _categoryRepository.GetByNameAsync(name);
        if (existingCategory != null)
            return null;

        var category = new Category
        {
            Name = name,
            Description = request.Description?.Trim()
        };

        await _categoryRepository.AddAsync(category);
        return MapToResponse(category);
    }

    public async Task<CategoryResponse?> UpdateAsync(int id, CategoryRequest request)
    {
        var category = await _categoryRepository.GetByIdAsync(id);
        if (category == null)
            return null;

        var name = request.Name.Trim();
        var existingCategory = await _categoryRepository.GetByNameAsync(name);
        if (existingCategory != null && existingCategory.Id != id)
            return null;

        category.Name = name;
        category.Description = request.Description?.Trim();

        await _categoryRepository.UpdateAsync(category);
        return MapToResponse(category);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return false;
        if (await _categoryRepository.HasRecipesAsync(id))
            return false;

        await _categoryRepository.DeleteAsync(category);
        return true;
    }

    private static CategoryResponse MapToResponse(Category category)
    {
        return new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            RecipeCount = category.Recipes?.Count ?? 0
        };
    }
}