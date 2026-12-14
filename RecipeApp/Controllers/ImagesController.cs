using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[ApiController]
[Route("api/recipes/{recipeId:int}/image")]
[Authorize]
public class ImagesController : ControllerBase
{
    private readonly IRecipeService _recipeService;
    private readonly IImageStorageService _imageStorageService;
    
    public ImagesController(
        IRecipeService recipeService,
        IImageStorageService imageStorageService)
    {
        _recipeService = recipeService;
        _imageStorageService = imageStorageService;
    }

    [HttpPost]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<IActionResult> Upload(int recipeId, IFormFile file)
    {
        if (!int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out var userId))
            return Unauthorized();

        if (file == null)
            return BadRequest(new { message = "Изображение не передано." });

        var recipe = await _recipeService.GetByIdAsync(recipeId);
        if (recipe == null)
            return NotFound(new { message = "Рецепт не найден." });

        string imagePath;
        try
        {
            imagePath = await _imageStorageService.SaveAsync(file);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }

        return Ok(new
        {
            message = "Изображение успешно загружено.",
            image = imagePath
        });
    }
}