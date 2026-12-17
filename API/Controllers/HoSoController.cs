using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

[ApiController]
[Route("api/ho-so")]
[Authorize]
public class HoSoController : ControllerBase
{
    private const string Khach = "KHACHHANG";
    private readonly IHoSoBusiness _business;
    public HoSoController(IHoSoBusiness business) => _business = business;

    private string Email => User.Identity!.Name!;   // lấy từ token, không nhận từ client
    private IActionResult KhongThay() => NotFound(new { message = "Không tìm thấy" });

    [Authorize(Roles = Khach), HttpGet]
    public async Task<IActionResult> Lay() => await _business.LayAsync(Email) is { } h ? Ok(h) : KhongThay();

    [Authorize(Roles = Khach), HttpPut]
    public async Task<IActionResult> Sua(HoSoRequest r) => await _business.SuaAsync(Email, r) ? Ok() : KhongThay();

    [Authorize(Roles = Khach), HttpGet("dia-chi")]
    public async Task<IActionResult> DiaChi() => Ok(await _business.DiaChiAsync(Email));

    [Authorize(Roles = Khach), HttpPost("dia-chi")]
    public async Task<IActionResult> Them(DiaChiRequest r) =>
        await _business.ThemDiaChiAsync(Email, r) is { } ma ? Ok(new { maDiaChi = ma }) : KhongThay();

    [Authorize(Roles = Khach), HttpPut("dia-chi/{ma}")]
    public async Task<IActionResult> SuaDiaChi(string ma, DiaChiRequest r) =>
        await _business.SuaDiaChiAsync(Email, ma, r) ? Ok() : KhongThay();

    [Authorize(Roles = Khach), HttpDelete("dia-chi/{ma}")]
    public async Task<IActionResult> Xoa(string ma) => await _business.XoaDiaChiAsync(Email, ma) ? Ok() : KhongThay();

    [HttpPut("mat-khau")]
    public async Task<IActionResult> DoiMatKhau(DoiMatKhauRequest r) =>
        await _business.DoiMatKhauAsync(Email, r) ? Ok() : BadRequest(new { message = "Mật khẩu hiện tại không đúng" });
}
