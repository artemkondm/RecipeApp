using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Recipes;

public class RecipeStepUpdateRequest
{
    public int? Id { get; set; }

    [Required]
    public string Description { get; set; } = string.Empty;

    public IFormFile? Image { get; set; }
}