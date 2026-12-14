using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.DTOs.Recipes;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecipesController : ControllerBase
{
    private readonly IRecipeService _recipeService;

    public RecipesController(IRecipeService recipeService)
    {
        _recipeService = recipeService;
    }
    
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search,
        [FromQuery] int? categoryId)
    {
        var recipes = await _recipeService.GetAllAsync(search, categoryId);

        return Ok(recipes);
    }
    
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var recipe = await _recipeService.GetByIdAsync(id);

        if (recipe == null)
            return NotFound();

        return Ok(recipe);
    }
    
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromForm] CreateRecipeRequest request)
    {
        var userId = int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );

        try
        {
            var recipe = await _recipeService.CreateAsync(request, userId);

            return CreatedAtAction(
                nameof(GetById),
                new { id = recipe.Id },
                recipe
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    
    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        UpdateRecipeRequest request)
    {
        var existingRecipe = await _recipeService.GetByIdAsync(id);

        if (existingRecipe == null)
            return NotFound();

        var userId = int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );

        bool isAdmin = User.IsInRole("Admin");

        if (!isAdmin && existingRecipe.AuthorName != User.Identity?.Name)
            return Forbid();

        try
        {
            var recipe = await _recipeService.UpdateAsync(id, request);

            if (recipe == null)
                return NotFound();

            return Ok(recipe);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var recipe = await _recipeService.GetByIdAsync(id);

        if (recipe == null)
            return NotFound();

        bool isAdmin = User.IsInRole("Admin");

        if (!isAdmin && recipe.AuthorName != User.Identity?.Name)
            return Forbid();

        await _recipeService.DeleteAsync(id);

        return NoContent();
    }
}