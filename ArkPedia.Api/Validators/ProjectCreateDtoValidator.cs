using FluentValidation;
using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Validators;

/// <summary>
/// Validator for project creation/update
/// </summary>
public class ProjectCreateDtoValidator : AbstractValidator<ProjectCreateDto>
{
    public ProjectCreateDtoValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required")
            .MaximumLength(200).WithMessage("Title must not exceed 200 characters");

        RuleFor(x => x.Category)
            .NotEmpty().WithMessage("Category is required")
            .MaximumLength(100).WithMessage("Category must not exceed 100 characters");

        RuleFor(x => x.Subcategory)
            .MaximumLength(100).WithMessage("Subcategory must not exceed 100 characters");

        RuleFor(x => x.Description)
            .MaximumLength(5000).WithMessage("Description must not exceed 5000 characters");

        RuleFor(x => x.Images)
            .NotNull().WithMessage("Images are required");

        RuleFor(x => x.Images.Main)
            .MaximumLength(2000).WithMessage("Main image URL must not exceed 2000 characters")
            .When(x => !string.IsNullOrEmpty(x.Images?.Main));
    }
}
