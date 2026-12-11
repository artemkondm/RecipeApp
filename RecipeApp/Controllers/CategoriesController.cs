using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.DTOs.Categories;
using RecipeApp.Services.Interfaces;

namespace RecipeApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoriesController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }
    
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _categoryService.GetAllAsync();
        return Ok(categories);
    }
    
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var category = await _categoryService.GetByIdAsync(id);
        if (category == null)
            return NotFound(new { message = "Категория не найдена." });

        return Ok(category);
    }
    
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create(CategoryRequest request)
    {
        var category = await _categoryService.CreateAsync(request);

        if (category == null)
            return Conflict(new { message = "Категория с таким названием уже существует." });

        return CreatedAtAction(
            nameof(GetById),
            new { id = category.Id },
            category
        );
    }
    
    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CategoryRequest request)
    {
        var category = await _categoryService.UpdateAsync(id, request);

        if (category == null)
            return Conflict(new { message = "Категория не найдена или такое название уже занято." });

        return Ok(category);
    }
    
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await _categoryService.DeleteAsync(id);

        if (!result)
            return BadRequest(new
            {
                message = "Не удалось удалить категорию. Возможно, она не существует или содержит рецепты."
            });

        return NoContent();
    }
}