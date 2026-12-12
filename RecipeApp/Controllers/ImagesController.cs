using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ImagesController : ControllerBase
{
    private readonly IRecipeService _recipeService;
    private readonly IImageStorageService _imageStorageService;
    
    public RecipeImagesController(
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
        
    }
}