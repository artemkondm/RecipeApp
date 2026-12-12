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
    public List<IngredientRequest> Ingredients { get; set; } = new();
    public List<string> Steps { get; set; } = new();
}