using BLL;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

// Công khai: chỉ trả sản phẩm đã xuất bản
[ApiController]
[Route("api/khach/san-pham")]
public class SanPhamKhachController : ControllerBase
{
    private readonly ISanPhamBusiness _business;
    public SanPhamKhachController(ISanPhamBusiness business) => _business = business;

    // danhMuc là đường dẫn, ví dụ "john-henry" hoặc "john-henry/ao-nam/ao-polo"; sapXep: moi-nhat, cu-nhat, gia-tang, gia-giam
    [HttpGet]
    public async Task<IActionResult> Ds(string? tuKhoa, string? danhMuc, decimal? giaTu, decimal? giaDen, string? size, string? mau,
                                        string? sapXep, int trang = 1, int soLuong = 12)
    {
        var (tong, ds) = await _business.KhachDsAsync(tuKhoa, danhMuc, giaTu, giaDen, size, mau, sapXep, trang, soLuong);
        return Ok(new { tong, trang, soLuong, ds });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ChiTiet(string id) =>
        await _business.KhachChiTietAsync(id) is { } sp ? Ok(sp) : NotFound(new { message = "Không tìm thấy sản phẩm" });
}
