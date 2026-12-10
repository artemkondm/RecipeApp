using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Recipes;

public class IngredientRequest
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = null!;
    
    [Range(0.01, 10000)]
    public decimal Quantity { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Unit { get; set; } = null!;
}