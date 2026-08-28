using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using TmsApi.Application.Interfaces;

namespace TmsApi.Controllers.V2;

[ApiController]
[Route("api/v{version:apiVersion}/courses")]
[ApiVersion("2.0")]
[Authorize]
public class CoursesController(ICachedCourseService cachedCourseService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetCourses(CancellationToken ct)
    {
        var courses = await cachedCourseService.GetAllCoursesAsync(ct);
        return Ok(courses);
    }

    [HttpGet("search")]
    [EnableRateLimiting("search")]
    public async Task<IActionResult> SearchCourses([FromQuery] string? term, CancellationToken ct)
    {
        var courses = await cachedCourseService.GetAllCoursesAsync(ct);
        if (string.IsNullOrWhiteSpace(term))
        {
            return Ok(courses);
        }

        var filtered = courses.Where(c =>
            c.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
            c.Code.Contains(term, StringComparison.OrdinalIgnoreCase)).ToList();

        return Ok(filtered);
    }
}