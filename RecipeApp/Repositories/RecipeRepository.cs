using Microsoft.EntityFrameworkCore;
using RecipeApp.Data;
using RecipeApp.Models;
using RecipeApp.Repositories.Interfaces;

namespace RecipeApp.Repositories;

public class RecipeRepository : IRecipeRepository
{
    private readonly ApplicationDbContext _context;

    public RecipeRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Recipe>> GetAllAsync(string? search, int? categoryId)
    {
        var query = _context.Recipes
            .AsNoTracking()
            .Include(r => r.Category)
            .Include(r => r.User)
            .Include(r => r.Ingredients)
            .Include(r => r.Steps)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(r => r.Title.ToLower().Contains(search.ToLower()));
        }

        if (categoryId.HasValue)
        {
            query = query.Where(r => r.CategoryId == categoryId);
        }
        
        return await query.ToListAsync();
    }

    public async Task<Recipe?> GetByIdAsync(int id)
    {
        return await _context.Recipes
            .Include(r => r.Category)
            .Include(r => r.User)
            .Include(r => r.Ingredients)
            .Include(r => r.Steps)
            .Include(r => r.Favorites)
            .FirstOrDefaultAsync(r => r.Id == id);
    }
    
    public async Task AddAsync(Recipe recipe)
    {
        await _context.Recipes.AddAsync(recipe);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Recipe recipe)
    {
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Recipe recipe)
    {
        _context.Recipes.Remove(recipe);
        await _context.SaveChangesAsync();
    }
    
    public async Task<List<Recipe>> GetByUserIdAsync(int userId)
    {
        return await _context.Recipes
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Category)
            .Include(r => r.Ingredients)
            .Include(r => r.Steps)
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.DateCreated)
            .ToListAsync();
    }
    
    public async Task<List<Recipe>> GetAllForAdminAsync()
    {
        return await _context.Recipes
            .Include(r => r.User)
            .Include(r => r.Category)
            .Include(r => r.Ingredients)
            .Include(r => r.Steps)
            .OrderByDescending(r => r.DateCreated)
            .AsNoTracking()
            .ToListAsync();
    }
}