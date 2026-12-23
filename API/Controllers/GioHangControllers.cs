using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

[ApiController, Route("api/gio-hang"), Authorize(Roles = "KHACHHANG")]
public class GioHangController : ControllerBase
{
    private readonly IGioHangBusiness _b;
    public GioHangController(IGioHangBusiness b) => _b = b;
    private string Email => User.Identity!.Name!;

    [HttpGet] public async Task<IActionResult> Lay() => Ok(await _b.LayAsync(Email));

    // Thay toàn bộ giỏ bằng danh sách gửi lên (thêm, sửa số lượng, xóa đều dùng cách này)
    [HttpPut]
    public async Task<IActionResult> Luu(GioHangRequest r) =>
        await _b.LuuAsync(Email, r, false) is { } kq ? Ok(kq) : NotFound(new { message = "Không tìm thấy khách hàng" });

    // Gộp giỏ của khách chưa đăng nhập vào giỏ đã lưu khi đăng nhập
    [HttpPost("gop")]
    public async Task<IActionResult> Gop(GioHangRequest r) =>
        await _b.LuuAsync(Email, r, true) is { } kq ? Ok(kq) : NotFound(new { message = "Không tìm thấy khách hàng" });
}

[ApiController, Route("api/yeu-thich"), Authorize(Roles = "KHACHHANG")]
public class YeuThichController : ControllerBase
{
    private readonly IGioHangBusiness _b;
    public YeuThichController(IGioHangBusiness b) => _b = b;
    private string Email => User.Identity!.Name!;

    [HttpGet] public async Task<IActionResult> Ds() => Ok(await _b.YeuThichAsync(Email));

    [HttpPost]
    public async Task<IActionResult> Them(YeuThichRequest r) => this.Tra(await _b.YeuThichThemAsync(Email, r.Anh));

    [HttpDelete]
    public async Task<IActionResult> Xoa([FromQuery] string anh)
    {
        await _b.YeuThichXoaAsync(Email, anh ?? "");
        return Ok();
    }
}
