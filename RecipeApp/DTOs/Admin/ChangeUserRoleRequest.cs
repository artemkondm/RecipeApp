using System.ComponentModel.DataAnnotations;

namespace RecipeApp.DTOs.Admin;

public class ChangeUserRoleRequest
{
    [Required]
    public string Role { get; set; } = string.Empty;
}