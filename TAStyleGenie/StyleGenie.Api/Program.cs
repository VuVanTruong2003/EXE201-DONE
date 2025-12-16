using StyleGenie.Application;
using StyleGenie.Infrastructure;
using StyleGenie.Application.TryOn;
using StyleGenie.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder.Extensions;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using StyleGenie.Api.Author.Service;

using StyleGenie.Infrastructure.Data.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddApplication()
               .AddInfrastructure(builder.Configuration);

builder.Services.AddScoped<ITryOnService, TryOnService>();

// ✅ CORS cho API (chỉ cần cho frontend gọi /api)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AppCors", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
// ✅ Thêm cấu hình Authentication dùng JWT
var jwtKey = builder.Configuration["Jwt:Key"] ?? "super-secret-key"; // bạn có thể lưu vào appsettings.json
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "StyleGenie";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<EmailService>();
builder.Services.AddScoped<EmailOtpService>();

builder.Services.AddAuthorization(); //
var app = builder.Build();

app.UseCors("AppCors");   // áp dụng cho API
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.UseSwagger();
app.UseSwaggerUI();

app.UseStaticFiles();     // static files không cần CORS vì proxy lo rồi
app.MapControllers();

app.Run();
