using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class AccountController : ControllerBase
{
    private readonly IRecipeService _recipeService;
    private readonly IFavoriteService _favoriteService;

    public AccountController(
        IRecipeService recipeService,
        IFavoriteService favoriteService)
    {
        _recipeService = recipeService;
        _favoriteService = favoriteService;
    }

    private bool TryGetUserId(out int userId)
    {
        return int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId
        );
    }
    
    [HttpGet("recipes")]
    public async Task<IActionResult> GetMyRecipes()
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();
        var recipes = await _recipeService.GetMyRecipesAsync(userId);
        return Ok(recipes);
    }
    
    [HttpGet("favorites")]
    public async Task<IActionResult> GetMyFavorites()
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var favorites = await _favoriteService.GetMyFavoritesAsync(userId);
        return Ok(favorites);
    }
    
    [HttpPost("favorites/{recipeId:int}")]
    public async Task<IActionResult> AddFavorite(int recipeId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var result = await _favoriteService.AddAsync(userId, recipeId);
        if (!result)
            return BadRequest(new
            {
                message = "Рецепт не существует или уже добавлен в избранное."
            });

        return Ok(new { message = "Рецепт добавлен в избранное." });
    }

    [HttpDelete("favorites/{recipeId:int}")]
    public async Task<IActionResult> DeleteFavorite(int recipeId)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var result = await _favoriteService.DeleteAsync(userId, recipeId);
        if (!result)
            return NotFound(new
            {
                message = "Рецепт не найден в избранном."
            });

        return NoContent();
    }
}