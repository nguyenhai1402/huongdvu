using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using DAL;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Model;

namespace BLL;

public record KetQuaDangNhap(string? Loi, string? Token = null, string? Email = null, string? HoTen = null, string? VaiTro = null);

public interface ITaiKhoanBusiness
{
    Task<bool> DangKyAsync(DangKyRequest r);
    Task<KetQuaDangNhap> DangNhapAsync(DangNhapRequest r);
    Task<TaiKhoan?> LayAsync(string email);
    Task<bool> DoiTrangThaiAsync(string email, string trangThai);
}

public class TaiKhoanBusiness : ITaiKhoanBusiness
{
    private readonly ITaiKhoanRepository _repo;
    private readonly IConfiguration _config;
    public TaiKhoanBusiness(ITaiKhoanRepository repo, IConfiguration config) { _repo = repo; _config = config; }

    public Task<bool> DangKyAsync(DangKyRequest r) => _repo.DangKyAsync(r, BCrypt.Net.BCrypt.HashPassword(r.MatKhau));
    public Task<TaiKhoan?> LayAsync(string email) => _repo.LayAsync(email);
    public Task<bool> DoiTrangThaiAsync(string email, string trangThai) => _repo.DoiTrangThaiAsync(email, trangThai);

    public async Task<KetQuaDangNhap> DangNhapAsync(DangNhapRequest r)
    {
        var tk = await _repo.LayAsync(r.Email.Trim());
        if (tk == null || !BCrypt.Net.BCrypt.Verify(r.MatKhau, tk.MatKhau))
            return new("Email hoặc mật khẩu không đúng");
        if (tk.TrangThai != "HOATDONG")
            return new("Tài khoản đã bị khóa");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var token = new JwtSecurityToken(
            claims: new[] { new Claim("email", tk.Email), new Claim("role", tk.VaiTro) },
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return new(null, new JwtSecurityTokenHandler().WriteToken(token), tk.Email, tk.HoTen, tk.VaiTro);
    }
}
