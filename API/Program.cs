using System.Text;
using API.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using BLL;
using DAL;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((_, log) => log
    .MinimumLevel.Information()
    .WriteTo.Console()
    .WriteTo.File("Logs/log-.txt", rollingInterval: RollingInterval.Day));

builder.Services.AddScoped<IDbHelper, DbHelper>();
builder.Services.AddScoped<IHeThongRepository, HeThongRepository>();
builder.Services.AddScoped<IHeThongBusiness, HeThongBusiness>();

builder.Services.AddScoped<ITaiKhoanRepository, TaiKhoanRepository>();
builder.Services.AddScoped<ITaiKhoanBusiness, TaiKhoanBusiness>();
builder.Services.AddScoped<IHoSoRepository, HoSoRepository>();
builder.Services.AddScoped<IHoSoBusiness, HoSoBusiness>();
builder.Services.AddScoped<IDanhMucRepository, DanhMucRepository>();
builder.Services.AddScoped<IDanhMucBusiness, DanhMucBusiness>();
builder.Services.AddScoped<ISanPhamRepository, SanPhamRepository>();
builder.Services.AddScoped<ISanPhamBusiness, SanPhamBusiness>();
builder.Services.AddScoped<IKhoRepository, KhoRepository>();
builder.Services.AddScoped<IKhoBusiness, KhoBusiness>();
builder.Services.AddScoped<IGioHangRepository, GioHangRepository>();
builder.Services.AddScoped<IGioHangBusiness, GioHangBusiness>();

var jwtKey = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Thiếu Jwt:Key");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = false,
        ValidateAudience = false,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        NameClaimType = "email",
        RoleClaimType = "role"
    };
    // Tài khoản vừa bị khóa thì token cũ cũng mất hiệu lực
    o.Events = new JwtBearerEvents
    {
        OnTokenValidated = async ctx =>
        {
            var repo = ctx.HttpContext.RequestServices.GetRequiredService<ITaiKhoanRepository>();
            var tk = await repo.LayAsync(ctx.Principal!.Identity!.Name!);
            if (tk?.TrangThai != "HOATDONG") ctx.Fail("Tài khoản đã bị khóa");
        }
    };
});
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o =>
{
    o.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer" });
    o.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        [new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } }] = Array.Empty<string>()
    });
});

var app = builder.Build();

app.UseMiddleware<XuLyLoiMiddleware>();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseDefaultFiles();   // "/" -> wwwroot/index.html
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
