using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

[ApiController]
[Route("api/san-pham")]
[Authorize(Roles = "QUANTRI,NGUOIBAN")]
public class SanPhamController : ControllerBase
{
    private readonly ISanPhamBusiness _business;
    private readonly IWebHostEnvironment _env;
    public SanPhamController(ISanPhamBusiness business, IWebHostEnvironment env) { _business = business; _env = env; }

    private IActionResult Tra(KetQua kq) => kq.Ma switch
    {
        200 => Ok(new { id = kq.Id }),
        404 => NotFound(new { message = kq.Loi }),
        400 => BadRequest(new { message = kq.Loi }),
        _ => Conflict(new { message = kq.Loi })
    };

    // Danh sách cho trang quản trị (gồm cả sản phẩm đang ẩn). Danh sách cho khách làm ở phần 4.
    [HttpGet("quan-tri")]
    public async Task<IActionResult> Ds(string? tuKhoa, string? loaiId, string? trangThai, int trang = 1, int soLuong = 10)
    {
        var (tong, ds) = await _business.DsAsync(tuKhoa ?? "", loaiId ?? "", trangThai ?? "", trang, soLuong);
        return Ok(new { tong, trang, soLuong, ds });
    }

    [HttpPost] public async Task<IActionResult> Them(SanPhamRequest r) => Tra(await _business.ThemAsync(r));
    [HttpPut("{id}")] public async Task<IActionResult> Sua(string id, SanPhamRequest r) => Tra(await _business.SuaAsync(id, r));
    [HttpPut("{id}/xuat-ban")] public async Task<IActionResult> XuatBan(string id) => Tra(await _business.TrangThaiAsync(id, true));
    [HttpPut("{id}/an")] public async Task<IActionResult> An(string id) => Tra(await _business.TrangThaiAsync(id, false));
    [HttpDelete("{id}")] public async Task<IActionResult> Xoa(string id) => Tra(await _business.XoaAsync(id));

    // Tải ảnh: chỉ nhận JPG, PNG, WEBP tối đa 5 MB; kiểm tra cả nội dung file, tên file do server tự đặt
    [HttpPost("anh"), RequestSizeLimit(5_000_000)]
    public async Task<IActionResult> TaiAnh(IFormFile file)
    {
        if (file == null || file.Length == 0 || file.Length > 5_000_000)
            return BadRequest(new { message = "File rỗng hoặc lớn hơn 5 MB" });
        var dau = new byte[12];
        await using (var doc = file.OpenReadStream()) { await doc.ReadAsync(dau, 0, 12); }
        string? duoi = null;
        if (dau[0] == 0xFF && dau[1] == 0xD8 && dau[2] == 0xFF) duoi = ".jpg";
        else if (dau[0] == 0x89 && dau[1] == 0x50 && dau[2] == 0x4E && dau[3] == 0x47) duoi = ".png";
        else if (System.Text.Encoding.ASCII.GetString(dau, 0, 4) == "RIFF" && System.Text.Encoding.ASCII.GetString(dau, 8, 4) == "WEBP") duoi = ".webp";
        if (duoi == null) return BadRequest(new { message = "Chỉ nhận ảnh JPG, PNG hoặc WEBP" });

        var thuMuc = Path.Combine(_env.WebRootPath, "img", "upload");
        Directory.CreateDirectory(thuMuc);
        var ten = Guid.NewGuid().ToString("N") + duoi;
        await using (var ra = System.IO.File.Create(Path.Combine(thuMuc, ten))) { await file.CopyToAsync(ra); }
        return Ok(new { url = "img/upload/" + ten });
    }
}
