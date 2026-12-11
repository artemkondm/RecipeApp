using Microsoft.EntityFrameworkCore;
using RecipeApp.Data;
using RecipeApp.Models;
using RecipeApp.Repositories.Interfaces;

namespace RecipeApp.Repositories;

public class FavoriteRepository : IFavoriteRepository
{
    private readonly ApplicationDbContext _context;

    public FavoriteRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Favorite>> GetByUserIdAsync(int userId)
    {
        return await _context.Favorites
            .AsNoTracking()
            .Include(f => f.Recipe)
            .ThenInclude(r => r.Category)
            .Include(f => f.Recipe)
            .ThenInclude(r => r.User)
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.DateAdded)
            .ToListAsync();
    }

    public async Task<bool> ExistsAsync(int userId, int recipeId)
    {
        return await _context.Favorites
            .AnyAsync(f => f.UserId == userId && f.RecipeId == recipeId);
    }

    public async Task AddAsync(Favorite favorite)
    {
        await _context.Favorites.AddAsync(favorite);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Favorite favorite)
    {
        _context.Favorites.Remove(favorite);
        await _context.SaveChangesAsync();
    }

    public async Task<Favorite?> GetAsync(int userId, int recipeId)
    {
        return await _context.Favorites
            .FirstOrDefaultAsync(f =>
                f.UserId == userId && f.RecipeId == recipeId);
    }
}