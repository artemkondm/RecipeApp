using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Auth;

public class RegisterRequest
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = null!;
    
    [Required]
    [EmailAddress]
    public string Email { get; set; } = null!;
    
    [Required]
    [MinLength(8)]
    public string Password { get; set; } = null!;
}