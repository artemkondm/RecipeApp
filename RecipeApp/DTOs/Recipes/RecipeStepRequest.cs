using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Recipes;

public class RecipeStepRequest
{
    [Required]
    public string Description { get; set; } = string.Empty;

    public IFormFile? Image { get; set; }
}