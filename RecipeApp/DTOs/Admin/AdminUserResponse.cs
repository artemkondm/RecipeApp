namespace RecipeApp.DTOs.Admin;

public class AdminUserResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool IsBlocked { get; set; }
    public DateTime DateRegistered { get; set; }
    public int RecipeCount { get; set; }
}