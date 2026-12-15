namespace RecipeApp.DTOs.Recipes;

public class RecipeResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? Image { get; set; }
    public int CookingTime { get; set; }
    public int Servings { get; set; }
    public DateTime DateCreated { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public int AuthorId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public List<RecipeIngredientResponse> Ingredients { get; set; } = new();
    public List<RecipeStepResponse> Steps { get; set; } = new();
}