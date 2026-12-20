using System.Text.Json;
using System.Text.RegularExpressions;
using DAL;
using Model;

namespace BLL;

public interface ISanPhamBusiness
{
    Task<(int Tong, List<SanPham> Ds)> DsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong);
    Task<KetQua> ThemAsync(SanPhamRequest r);
    Task<KetQua> SuaAsync(string id, SanPhamRequest r);
    Task<KetQua> TrangThaiAsync(string id, bool xuatBan);
    Task<KetQua> XoaAsync(string id);
    Task<(int Tong, List<SanPhamKhach> Ds)> KhachDsAsync(string? tuKhoa, string? danhMuc, decimal? giaTu, decimal? giaDen, string? size, string? mau, string? sapXep, int trang, int soLuong);
    Task<SanPham?> KhachChiTietAsync(string id);
}

public class SanPhamBusiness : ISanPhamBusiness
{
    private readonly ISanPhamRepository _repo;
    public SanPhamBusiness(ISanPhamRepository repo) => _repo = repo;

    private const string Trung = "SKU, mã vạch hoặc biến thể (màu, size) bị trùng";
    private const string LoaiSai = "Loại sản phẩm không hợp lệ (phải là danh mục cấp 3)";

    public Task<(int, List<SanPham>)> DsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong) =>
        _repo.DsAsync(tuKhoa ?? "", loaiId ?? "", trangThai ?? "", Math.Max(1, trang), Math.Clamp(soLuong, 1, 100));

    // Biến thể mới (chưa có mã) được cấp mã ở đây; hình ảnh giữ đúng thứ tự gửi lên
    private static (string, string) TaoJson(SanPhamRequest r)
    {
        var bt = r.BienThe.Select(b => new
        {
            id = string.IsNullOrWhiteSpace(b.Id) ? "BT" + Guid.NewGuid().ToString("N") : b.Id,
            sku = b.Sku.Trim(), maVach = b.MaVach.Trim(), mau = b.Mau.Trim(), size = b.Size.Trim(), gia = b.Gia, tonKho = b.TonKho
        });
        var ha = r.HinhAnh.Select((h, i) => new { id = "HA" + Guid.NewGuid().ToString("N"), url = h.Url.Trim(), thuTu = i, mau = (h.Mau ?? "").Trim() });
        return (JsonSerializer.Serialize(bt), JsonSerializer.Serialize(ha));
    }

    public async Task<KetQua> ThemAsync(SanPhamRequest r)
    {
        var (bt, ha) = TaoJson(r);
        var (ma, id) = await _repo.ThemAsync(r, DanhMucBusiness.TaoSlug(r.Ten), bt, ha);
        return ma switch { 0 => new(200, null, id), 4 => new(400, LoaiSai), _ => new(409, Trung) };
    }

    public async Task<KetQua> SuaAsync(string id, SanPhamRequest r)
    {
        var (bt, ha) = TaoJson(r);
        return await _repo.SuaAsync(id, r, bt, ha) switch
        {
            0 => new(200, null, id), 1 => new(404, "Không tìm thấy sản phẩm"), 4 => new(400, LoaiSai), _ => new(409, Trung)
        };
    }

    public async Task<KetQua> TrangThaiAsync(string id, bool xuatBan) =>
        await _repo.TrangThaiAsync(id, xuatBan) switch
        {
            0 => new(200), 1 => new(404, "Không tìm thấy sản phẩm"), _ => new(400, "Cần ít nhất một biến thể và một hình ảnh mới xuất bản được")
        };

    public async Task<KetQua> XoaAsync(string id) =>
        await _repo.XoaAsync(id) switch
        {
            0 => new(200), 1 => new(404, "Không tìm thấy sản phẩm"), _ => new(409, "Sản phẩm đã được dùng ở nơi khác, hãy chọn Ẩn thay vì xóa")
        };

    private static readonly string[] CachSapXep = { "moi-nhat", "cu-nhat", "gia-tang", "gia-giam" };

    public Task<(int, List<SanPhamKhach>)> KhachDsAsync(string? tuKhoa, string? danhMuc, decimal? giaTu, decimal? giaDen, string? size, string? mau, string? sapXep, int trang, int soLuong)
    {
        // bỏ ký tự đặc biệt của LIKE để từ khóa không bị hiểu thành mẫu tìm kiếm
        var tk = Regex.Replace(tuKhoa ?? "", @"[%_\[\]]", " ").Trim();
        if (tk.Length > 100) tk = tk[..100];
        var cach = CachSapXep.Contains(sapXep ?? "") ? sapXep! : "moi-nhat";
        return _repo.KhachDsAsync(tk, (danhMuc ?? "").Trim().Trim('/'), giaTu, giaDen, (size ?? "").Trim(), (mau ?? "").Trim(), cach,
            Math.Max(1, trang), Math.Clamp(soLuong, 1, 48));
    }

    public Task<SanPham?> KhachChiTietAsync(string id) => _repo.KhachChiTietAsync(id);
}
