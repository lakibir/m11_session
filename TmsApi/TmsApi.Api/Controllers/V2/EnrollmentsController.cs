using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using TmsApi.Api.Hubs;
using TmsApi.Api.Services;
using TmsApi.Application.Enrollments.Commands;
using TmsApi.Application.Enrollments.Queries;
using TmsApi.Application.DTOs;
using TmsApi.Application.Hubs;
using TmsApi.Infrastructure.Persistence;

namespace TmsApi.Api.Controllers.V2;

[ApiController]
[Route("api/v{version:apiVersion}/enrollments")]
[ApiVersion("2.0")]
[Authorize]
public class EnrollmentsController(
    IMediator mediator,
    TmsDbContext context,
    EnrollmentApprovalState approvalState,
    IHubContext<TmsHub, ITmsHubClient> hubContext) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(List<EnrollmentListItemDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetEnrollments(CancellationToken ct)
    {
        var enrollments = await context.Enrollments
            .AsNoTracking()
            .Include(enrollment => enrollment.Student)
            .Include(enrollment => enrollment.Course)
            .OrderByDescending(enrollment => enrollment.EnrolledAt)
            .Select(enrollment => new EnrollmentListItemDto(
                enrollment.Id.ToString(),
                enrollment.StudentId,
                enrollment.Student.Name,
                enrollment.CourseId,
                enrollment.Course.Title,
                approvalState.GetStatus(enrollment.Id.ToString()),
                enrollment.EnrolledAt))
            .ToListAsync(ct);

        return Ok(enrollments);
    }

    [HttpPost]
    [ProducesResponseType(typeof(EnrollmentCreated), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Enroll(EnrollStudentCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Match<IActionResult>(
            onSuccess: created => CreatedAtAction(
                nameof(GetSchedule),
                new { studentId = created.StudentId },
                created),
            onFailure: error =>
            {
                var status = error.Code switch
                {
                    "student_not_found" => StatusCodes.Status404NotFound,
                    "course_not_found" => StatusCodes.Status404NotFound,
                    "course_full" or "already_enrolled" => StatusCodes.Status409Conflict,
                    _ => StatusCodes.Status400BadRequest
                };

                return Problem(
                    statusCode: status,
                    title: "Enrollment rejected",
                    detail: error.Message,
                    type: $"https://tms.local/errors/{error.Code}");
            });
    }

    [HttpPost("{id}/approve")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ApproveEnrollment(string id)
    {
        if (!int.TryParse(id, out _))
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid enrollment id",
                detail: "Enrollment id must be a valid number.");
        }

        approvalState.Approve(id);
        await hubContext.Clients.All.ReceiveEnrollmentStatusUpdated(id, "Approved");
        return NoContent();
    }

    [HttpGet("{studentId:int}/schedule")]
    [ProducesResponseType(typeof(ScheduleDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSchedule(int studentId, CancellationToken ct)
    {
        var schedule = await mediator.Send(new GetStudentScheduleQuery(studentId), ct);
        return Ok(schedule);
    }
}
