using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.DTOs.Admin;
using RecipeApp.DTOs.Recipes;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[Authorize(Roles = "Admin")]
[Route("api/admin")]
[ApiController]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    private int GetCurrentUserId()
    {
        return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _adminService.GetUsersAsync();
        return Ok(users);
    }

    [HttpGet("users/{userId}")]
    public async Task<IActionResult> GetUser(int userId)
    {
        var user = await _adminService.GetUserByIdAsync(userId);
        if (user == null) return NotFound();
        return Ok(user);
    }

    [HttpPut("users/{userId}/role")]
    public async Task<IActionResult> ChangeUserRole(int userId, [FromBody] ChangeUserRoleRequest request)
    {
        try
        {
            await _adminService.ChangeUserRoleAsync(userId, request.Role, GetCurrentUserId());
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    
    [HttpPut("users/{id:int}/block")]
    public async Task<IActionResult> BlockUser(int id)
    {
        return await SetUserBlocked(id, true);
    }
    
    [HttpPut("users/{id:int}/unblock")]
    public async Task<IActionResult> UnblockUser(int id)
    {
        return await SetUserBlocked(id, false);
    }

    private async Task<IActionResult> SetUserBlocked(
        int id,
        bool isBlocked)
    {
        try
        {
            await _adminService.SetUserBlockedAsync(
                id,
                isBlocked,
                GetCurrentUserId()
            );

            return Ok(new
            {
                message = isBlocked
                    ? "Пользователь заблокирован"
                    : "Пользователь разблокирован"
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    
    [HttpDelete("users/{id:int}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        try
        {
            await _adminService.DeleteUserAsync(
                id,
                GetCurrentUserId()
            );

            return Ok(new { message = "Пользователь удалён" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    
    [HttpGet("recipes")]
    public async Task<IActionResult> GetRecipes()
    {
        var recipes = await _adminService.GetRecipesAsync();
        return Ok(recipes);
    }

    [HttpDelete("recipes/{id:int}")]
    public async Task<IActionResult> DeleteRecipe(int id)
    {
        try
        {
            await _adminService.DeleteRecipeAsync(id);
            return Ok(new { message = "Рецепт удалён." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
    
    [HttpPut("recipes/{id:int}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateRecipe(
        int id,
        [FromForm] UpdateRecipeRequest request)
    {
        try
        {
            var recipe = await _adminService.UpdateRecipeAsync(id, request);

            if (recipe == null)
                return NotFound(new { message = "Рецепт не найден." });

            return Ok(recipe);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}