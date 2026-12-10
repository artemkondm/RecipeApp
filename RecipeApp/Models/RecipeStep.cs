namespace RecipeApp.Models;

public class RecipeStep
{
    public int Id { get; set; }
    public int RecipeId { get; set; }
    public Recipe Recipe { get; set; } = null!;
    public string Description { get; set; } = string.Empty;
    public int StepNumber { get; set; }
}