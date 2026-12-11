namespace RecipeApp.DTOs.Favorites;

public class FavoriteResponse
{
    public int RecipeId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Image { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public DateTime DateAdded { get; set; }
}