using System.Text;
using GymOS.Data;
using GymOS.Models;
using GymOS.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddScoped<TokenService>();
builder.Services.AddDbContext<GymDbContext>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
var secret = builder.Configuration["Jwt:Secret"] ?? throw new InvalidOperationException("Thiếu Jwt:Secret trong cấu hình.");
if (secret.Length < 16) throw new InvalidOperationException("Jwt:Secret phải có ít nhất 16 ký tự.");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => {
    o.TokenValidationParameters = new TokenValidationParameters { ValidateIssuer = false, ValidateAudience = false, ValidateLifetime = true, ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)), ClockSkew = TimeSpan.FromSeconds(30), RoleClaimType = "role", NameClaimType = "uid" };
});
builder.Services.AddAuthorization();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.AllowAnyHeader().AllowAnyMethod().WithOrigins((builder.Configuration["Cors:Origins"] ?? "http://localhost:5000").Split(','))));
var app = builder.Build();
if (!app.Environment.IsDevelopment()) app.UseExceptionHandler("/Home/Error");
app.UseHttpsRedirection(); app.UseStaticFiles(); app.UseRouting(); app.UseCors(); app.UseAuthentication(); app.UseAuthorization();
app.MapControllers();
app.MapControllerRoute(name: "admin", pattern: "admin/{action=Index}", defaults: new { controller = "Home" });
app.MapControllerRoute(name: "default", pattern: "{controller=Home}/{action=Index}/{id?}");
app.MapGet("/health", async (GymDbContext db) => { await db.Database.ExecuteSqlRawAsync("SELECT 1"); return Results.Ok(new { ok = true }); });
app.Run();