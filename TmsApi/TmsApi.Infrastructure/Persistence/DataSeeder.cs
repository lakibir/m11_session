using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using TmsApi.Domain.Entities;
using TmsApi.Infrastructure.Identity;

namespace TmsApi.Infrastructure.Persistence;

public static class DataSeeder
{
    public static async Task SeedAsync(TmsDbContext context, RoleManager<IdentityRole> roleManager)
    {
        await context.Database.EnsureCreatedAsync();

        foreach (var role in new[] { "Admin", "Instructor", "Student" })
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        if (!await context.Students.AnyAsync())
        {
            var students = new List<Student>
            {
                new() { RegistrationNumber = "TMS-2026-0001", Name = "Alice Smith", GPA = 3.8m, IsActive = true },
                new() { RegistrationNumber = "TMS-2026-0002", Name = "Bob Jones", GPA = 2.9m, IsActive = true },
                new() { RegistrationNumber = "TMS-2026-0003", Name = "Charlie Brown", GPA = 3.4m, IsActive = false },
                new() { RegistrationNumber = "TMS-2026-0004", Name = "Diana Prince", GPA = 3.9m, IsActive = true },
                new() { RegistrationNumber = "TMS-2026-0005", Name = "Evan Wright", GPA = 2.5m, IsActive = true }
            };

            var courses = new List<Course>
            {
                new() { Code = "CS-101", Title = "Introduction to Computer Science", MaxCapacity = 30, InstructorId = "seed-instructor-1" },
                new() { Code = "CS-201", Title = "Data Structures and Algorithms", MaxCapacity = 25, InstructorId = "seed-instructor-2" },
                new() { Code = "MAT-101", Title = "Calculus I", MaxCapacity = 40, InstructorId = "seed-instructor-3" }
            };

            context.Students.AddRange(students);
            context.Courses.AddRange(courses);
            await context.SaveChangesAsync();

            var enrollments = new List<Enrollment>
            {
                new() { StudentId = students[0].Id, CourseId = courses[0].Id, Grade = 4.0m },
                new() { StudentId = students[0].Id, CourseId = courses[1].Id, Grade = 3.6m },
                new() { StudentId = students[1].Id, CourseId = courses[0].Id, Grade = 2.8m },
                new() { StudentId = students[3].Id, CourseId = courses[1].Id, Grade = 3.9m }
            };

            context.Enrollments.AddRange(enrollments);
            await context.SaveChangesAsync();
        }
    }
}
