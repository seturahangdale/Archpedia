using System.Collections.Generic;
using System.Threading.Tasks;
using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

public interface ICategoryService
{
    Task<IEnumerable<CategoryDto>> GetCategoriesAsync();
    Task<CategoryDto?> GetCategoryByIdAsync(string id);
    Task<CategoryDto?> GetCategoryBySlugAsync(string slug);
    Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto createCategoryDto);
    Task<bool> UpdateCategoryAsync(string id, CreateCategoryDto updateCategoryDto);
    Task<bool> DeleteCategoryAsync(string id);
    
    // Subcategories
    Task<SubcategoryDto> AddSubcategoryAsync(CreateSubcategoryDto createSubcategoryDto);
    Task<bool> DeleteSubcategoryAsync(string id);
}
