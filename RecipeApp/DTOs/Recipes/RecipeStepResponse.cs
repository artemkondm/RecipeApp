namespace RecipeApp.DTOs.Recipes;

public class RecipeStepResponse
{
    public int Id { get; set; }
    public int StepNumber { get; set; }
    public string Description { get; set; } = string.Empty;
    public string? Image { get; set; }
}