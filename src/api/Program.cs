using System.Text.Json.Serialization;

using Api.Modules.Buildings;

using Api.Modules.Identity;

using Api.Shared.Auth;

using Api.Shared.Persistence;

using Microsoft.EntityFrameworkCore;



var builder = WebApplication.CreateBuilder(args);
var runDemoAccountBackfill = args.Contains("--backfill-demo-entra-object-ids", StringComparer.OrdinalIgnoreCase);



// ---- 1. Register services (dependency injection container) ---- 

var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "ConnectionStrings:Default is not set. dotnet run does not read the .env file. " +
        "Set it with user-secrets or the ConnectionStrings__Default environment variable. " +
        "See 'Run the API locally' in README.md.");
}

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));

builder.Services.AddBuildingOpsAuth(builder.Configuration);

builder.Services.AddValidation();                       // runs [Required], [Range]... automatically 

builder.Services.AddProblemDetails();                   // standard error format 

builder.Services.AddOpenApi();

builder.Services.ConfigureHttpJsonOptions(o =>

    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false))); // "Apartment" instead of 0 



var app = builder.Build();



// ---- 2. Middleware pipeline (order matters!) ---- 

app.UseExceptionHandler();

app.UseStatusCodePages();

if (app.Environment.IsDevelopment())

{

    app.MapOpenApi().AllowAnonymous();                  // /openapi/v1.json (development only) 

    await DemoData.SeedAsync(app.Services);

}

if (runDemoAccountBackfill)
{
    await DemoAccountProvisioning.ApplyConfiguredLinksAsync(app.Services);
    return;
}
app.UseAuthentication();                                // who are you? 

app.UseAuthorization();                                 // may you do this? 



// ---- 3. Endpoints ---- 

app.MapGet("/health", () => Results.Ok(new { status = "ok" })).AllowAnonymous();



var api = app.MapGroup("/api/v1").RequireAuthorization();

api.MapMeEndpoints();

api.MapBuildingEndpoints();



app.Run();



public partial class Program { }
