using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Recipes;

public class UpdateRecipeRequest
{
    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [Range(1, 1440)]
    public int CookingTime { get; set; }

    [Range(1, 100)]
    public int Servings { get; set; }

    [Required]
    public int CategoryId { get; set; }
    
    public IFormFile? Image { get; set; }

    public List<IngredientRequest> Ingredients { get; set; } = new();

    public List<RecipeStepUpdateRequest> Steps { get; set; } = new();
}