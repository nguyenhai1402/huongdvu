using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

public static class KetQuaExtensions
{
    public static IActionResult Tra(this ControllerBase c, KetQua kq) => kq.Ma switch
    {
        200 => c.Ok(new { id = kq.Id }),
        404 => c.NotFound(new { message = kq.Loi }),
        400 => c.BadRequest(new { message = kq.Loi }),
        _ => c.Conflict(new { message = kq.Loi })
    };
}

// Công khai: cửa hàng đang hoạt động và kiểm tra còn hàng
[ApiController, Route("api/khach/cua-hang")]
public class CuaHangKhachController : ControllerBase
{
    private readonly IKhoBusiness _b;
    public CuaHangKhachController(IKhoBusiness b) => _b = b;

    [HttpGet] public async Task<IActionResult> Ds(string? thuongHieu) => Ok(await _b.CuaHangDsAsync(thuongHieu, true));

    [HttpGet("ton-kho")]
    public async Task<IActionResult> TonKho(string maSanPham, string? mau, string? size, string? tinh, string? quan) =>
        Ok(await _b.KiemTonKhoAsync(maSanPham, mau, size, tinh, quan));
}

[ApiController, Route("api/cua-hang"), Authorize(Roles = "QUANTRI")]
public class CuaHangController : ControllerBase
{
    private readonly IKhoBusiness _b;
    public CuaHangController(IKhoBusiness b) => _b = b;

    [HttpGet("quan-tri")] public async Task<IActionResult> Ds() => Ok(await _b.CuaHangDsAsync(null, false));
    [HttpPost] public async Task<IActionResult> Them(CuaHangRequest r) => this.Tra(await _b.CuaHangThemAsync(r));
    [HttpPut("{id}")] public async Task<IActionResult> Sua(string id, CuaHangRequest r) => this.Tra(await _b.CuaHangSuaAsync(id, r));
    [HttpDelete("{id}")] public async Task<IActionResult> Xoa(string id) => this.Tra(await _b.CuaHangXoaAsync(id));
    [HttpGet("{id}/ton-kho")] public async Task<IActionResult> TonKho(string id) => Ok(await _b.CuaHangTonKhoAsync(id));
}

[ApiController, Route("api/ton-kho"), Authorize(Roles = "QUANTRI,NGUOIBAN")]
public class TonKhoController : ControllerBase
{
    private readonly IKhoBusiness _b;
    public TonKhoController(IKhoBusiness b) => _b = b;

    [HttpGet]
    public async Task<IActionResult> Ds(string? tuKhoa, string? loaiId, string? trangThai, int trang = 1, int soLuong = 12)
    {
        var (tong, ds) = await _b.TonKhoDsAsync(tuKhoa, loaiId, trangThai, trang, soLuong);
        return Ok(new { tong, trang, soLuong, ds });
    }

    [HttpPost("dieu-chinh")]
    public async Task<IActionResult> DieuChinh(DieuChinhRequest r)
    {
        var kq = await _b.DieuChinhAsync(User.Identity!.Name!, r);
        return kq.Ma == 200 ? Ok(new { tonKho = int.Parse(kq.Id!) }) : this.Tra(kq);
    }

    [HttpGet("{maBienThe}/lich-su")] public async Task<IActionResult> LichSu(string maBienThe) => Ok(await _b.LichSuAsync(maBienThe));
}
