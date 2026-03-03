using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace ArkPedia.Api.Services.Implementations;

public class CategoryService : ICategoryService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;

    public CategoryService(IDbConnectionFactory dbConnectionFactory)
    {
        _dbConnectionFactory = dbConnectionFactory;
    }

    public async Task<IEnumerable<CategoryDto>> GetCategoriesAsync()
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        const string sql = @"
            SELECT 
                c.Id, c.Name, c.Slug, c.Description, c.ImagePath, c.IsVisibleHome,
                s.Id, s.CategoryId, s.Name, s.Slug
            FROM Categories c
            LEFT JOIN Subcategories s ON c.Id = s.CategoryId";

        var categoryDictionary = new Dictionary<string, CategoryDto>();

        await connection.QueryAsync<CategoryDto, SubcategoryDto, CategoryDto>(
            sql,
            (category, subcategory) =>
            {
                if (!categoryDictionary.TryGetValue(category.Id, out var categoryEntry))
                {
                    categoryEntry = category;
                    categoryEntry.Subcategories = new List<SubcategoryDto>();
                    categoryDictionary.Add(categoryEntry.Id, categoryEntry);
                }

                if (subcategory != null && !string.IsNullOrEmpty(subcategory.Id))
                {
                    categoryEntry.Subcategories.Add(subcategory);
                }

                return categoryEntry;
            },
            splitOn: "Id"
        );

        return categoryDictionary.Values;
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(string id)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        const string sql = @"
            SELECT 
                c.Id, c.Name, c.Slug, c.Description, c.ImagePath, c.IsVisibleHome,
                s.Id, s.CategoryId, s.Name, s.Slug
            FROM Categories c
            LEFT JOIN Subcategories s ON c.Id = s.CategoryId
            WHERE c.Id = @Id";

        var categoryDictionary = new Dictionary<string, CategoryDto>();

        await connection.QueryAsync<CategoryDto, SubcategoryDto, CategoryDto>(
            sql,
            (category, subcategory) =>
            {
                if (!categoryDictionary.TryGetValue(category.Id, out var categoryEntry))
                {
                    categoryEntry = category;
                    categoryEntry.Subcategories = new List<SubcategoryDto>();
                    categoryDictionary.Add(categoryEntry.Id, categoryEntry);
                }

                if (subcategory != null && !string.IsNullOrEmpty(subcategory.Id))
                {
                    categoryEntry.Subcategories.Add(subcategory);
                }

                return categoryEntry;
            },
            new { Id = id },
            splitOn: "Id"
        );

        return categoryDictionary.Values.FirstOrDefault();
    }

    public async Task<CategoryDto?> GetCategoryBySlugAsync(string slug)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        const string sql = @"
            SELECT 
                c.Id, c.Name, c.Slug, c.Description, c.ImagePath, c.IsVisibleHome,
                s.Id, s.CategoryId, s.Name, s.Slug
            FROM Categories c
            LEFT JOIN Subcategories s ON c.Id = s.CategoryId
            WHERE c.Slug = @Slug";

        var categoryDictionary = new Dictionary<string, CategoryDto>();

        await connection.QueryAsync<CategoryDto, SubcategoryDto, CategoryDto>(
            sql,
            (category, subcategory) =>
            {
                if (!categoryDictionary.TryGetValue(category.Id, out var categoryEntry))
                {
                    categoryEntry = category;
                    categoryEntry.Subcategories = new List<SubcategoryDto>();
                    categoryDictionary.Add(categoryEntry.Id, categoryEntry);
                }

                if (subcategory != null && !string.IsNullOrEmpty(subcategory.Id))
                {
                    categoryEntry.Subcategories.Add(subcategory);
                }

                return categoryEntry;
            },
            new { Slug = slug },
            splitOn: "Id"
        );

        return categoryDictionary.Values.FirstOrDefault();
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        var id = Guid.NewGuid().ToString();
        var slug = dto.Name.ToLower().Replace(" ", "-").Replace("/", "-");

        const string sql = @"
            INSERT INTO Categories (Id, Name, Slug, Description, ImagePath, IsVisibleHome)
            VALUES (@Id, @Name, @Slug, @Description, @ImagePath, @IsVisibleHome);
            SELECT * FROM Categories WHERE Id = @Id;";

        var category = await connection.QuerySingleAsync<CategoryDto>(sql, new 
        { 
            Id = id, 
            Name = dto.Name, 
            Slug = slug, 
            Description = dto.Description, 
            ImagePath = dto.ImagePath,
            IsVisibleHome = dto.IsVisibleHome
        });

        category.Subcategories = new List<SubcategoryDto>();
        return category;
    }

    public async Task<bool> UpdateCategoryAsync(string id, CreateCategoryDto dto)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        var slug = dto.Name.ToLower().Replace(" ", "-").Replace("/", "-");

        const string sql = @"
            UPDATE Categories 
            SET Name = @Name, Slug = @Slug, Description = @Description, ImagePath = @ImagePath, IsVisibleHome = @IsVisibleHome
            WHERE Id = @Id";

        var rows = await connection.ExecuteAsync(sql, new 
        { 
            Id = id, 
            Name = dto.Name, 
            Slug = slug, 
            Description = dto.Description, 
            ImagePath = dto.ImagePath,
            IsVisibleHome = dto.IsVisibleHome
        });

        return rows > 0;
    }

    public async Task<bool> DeleteCategoryAsync(string id)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        const string sql = "DELETE FROM Categories WHERE Id = @Id";
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }

    public async Task<SubcategoryDto> AddSubcategoryAsync(CreateSubcategoryDto dto)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        
        var id = Guid.NewGuid().ToString();
        var slug = dto.Name.ToLower().Trim().Replace(" ", "-").Replace("/", "-");

        const string sql = @"
            INSERT INTO Subcategories (Id, CategoryId, Name, Slug)
            OUTPUT INSERTED.Id, INSERTED.CategoryId, INSERTED.Name, INSERTED.Slug
            VALUES (@Id, @CategoryId, @Name, @Slug);";

        var subcategory = await connection.QuerySingleAsync<SubcategoryDto>(sql, new 
        { 
            Id = id, 
            CategoryId = dto.CategoryId,
            Name = dto.Name, 
            Slug = slug
        });

        return subcategory;
    }

    public async Task<bool> DeleteSubcategoryAsync(string id)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        const string sql = "DELETE FROM Subcategories WHERE Id = @Id";
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }
}
