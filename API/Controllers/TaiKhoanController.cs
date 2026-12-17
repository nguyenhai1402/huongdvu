using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

[ApiController]
[Route("api/tai-khoan")]
public class TaiKhoanController : ControllerBase
{
    private readonly ITaiKhoanBusiness _business;
    public TaiKhoanController(ITaiKhoanBusiness business) => _business = business;

    [HttpPost("dang-ky")]
    public async Task<IActionResult> DangKy(DangKyRequest r)
    {
        return await _business.DangKyAsync(r) ? Ok(new { message = "Đăng ký thành công" }) : Conflict(new { message = "Email đã tồn tại" });
    }

    [HttpPost("dang-nhap")]
    public async Task<IActionResult> DangNhap(DangNhapRequest r)
    {
        var kq = await _business.DangNhapAsync(r);
        return kq.Loi == null ? Ok(kq) : Unauthorized(new { message = kq.Loi });
    }

    [Authorize, HttpGet("toi")]
    public async Task<IActionResult> Toi()
    {
        var tk = await _business.LayAsync(User.Identity!.Name!);
        return tk == null ? NotFound() : Ok(new { tk.Email, tk.HoTen, tk.VaiTro, tk.TrangThai });
    }

    [Authorize(Roles = "QUANTRI"), HttpPut("{email}/khoa")]
    public Task<IActionResult> Khoa(string email) => DoiTrangThai(email, "BIKHOA");

    [Authorize(Roles = "QUANTRI"), HttpPut("{email}/mo-khoa")]
    public Task<IActionResult> MoKhoa(string email) => DoiTrangThai(email, "HOATDONG");

    private async Task<IActionResult> DoiTrangThai(string email, string trangThai) =>
        await _business.DoiTrangThaiAsync(email, trangThai) ? Ok() : NotFound(new { message = "Không tìm thấy tài khoản" });
}
