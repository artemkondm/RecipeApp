namespace RecipeApp.Models;

public class Recipe
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? Image { get; set; }
    public int CookingTime { get; set; }
    public int Servings { get; set; }
    public User User { get; set; } = null!;
    public int UserId { get; set; }
    public Category Category { get; set; } = null!;
    public int CategoryId { get; set; }
    public DateTime DateCreated { get; set; }
    public ICollection<RecipeIngredient> Ingredients { get; set; } = new List<RecipeIngredient>();
    public ICollection<RecipeStep> Steps { get; set; } = new List<RecipeStep>();
    public ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();
}