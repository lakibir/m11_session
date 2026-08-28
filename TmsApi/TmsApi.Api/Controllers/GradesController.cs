using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using TmsApi.Application.DTOs;
using TmsApi.Infrastructure.Persistence;

namespace TmsApi.Api.Controllers;

[ApiController]
[Route("api/grades")]
[Authorize(Roles = "Instructor,Admin")]
public class GradesController(TmsDbContext context) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(typeof(GradeResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> PostGrade(GradePayload payload, CancellationToken ct)
    {
        if (payload.StudentId <= 0 || payload.CourseId <= 0 || payload.Score < 0 || payload.Score > 100)
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid grade payload",
                detail: "StudentId, CourseId, and Score must be valid values.");
        }

        var enrollment = await context.Enrollments
            .SingleOrDefaultAsync(
                item => item.StudentId == payload.StudentId && item.CourseId == payload.CourseId,
                ct);

        if (enrollment is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Enrollment not found",
                detail: "No enrollment exists for the selected student and course.");
        }

        enrollment.Grade = payload.Score;
        await context.SaveChangesAsync(ct);

        return StatusCode(StatusCodes.Status201Created, new GradeResponse(enrollment.Id.ToString(), true));
    }
}
