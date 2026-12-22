using DAL;
using Model;

namespace BLL;

public interface IKhoBusiness
{
    Task<List<CuaHang>> CuaHangDsAsync(string? thuongHieu, bool chiHoatDong);
    Task<KetQua> CuaHangThemAsync(CuaHangRequest r);
    Task<KetQua> CuaHangSuaAsync(string id, CuaHangRequest r);
    Task<KetQua> CuaHangXoaAsync(string id);
    Task<object> CuaHangTonKhoAsync(string id);
    Task<List<CuaHangTon>> KiemTonKhoAsync(string maSanPham, string? mau, string? size, string? tinh, string? quan);
    Task<(int Tong, List<TonKhoDong> Ds)> TonKhoDsAsync(string? tuKhoa, string? loaiId, string? trangThai, int trang, int soLuong);
    Task<KetQua> DieuChinhAsync(string email, DieuChinhRequest r);
    Task<List<LichSuTonKho>> LichSuAsync(string maBienThe);
}

public class KhoBusiness : IKhoBusiness
{
    private readonly IKhoRepository _repo;
    public KhoBusiness(IKhoRepository repo) => _repo = repo;

    private const string Trung = "Cửa hàng đã tồn tại (trùng tên hoặc địa chỉ)";
    private const string HieuSai = "Thương hiệu không hợp lệ";

    public Task<List<CuaHang>> CuaHangDsAsync(string? thuongHieu, bool chiHoatDong) => _repo.CuaHangDsAsync(thuongHieu ?? "", chiHoatDong);

    public async Task<KetQua> CuaHangThemAsync(CuaHangRequest r)
    {
        var (ma, id) = await _repo.CuaHangThemAsync(r);
        return ma switch { 0 => new(200, null, id), 4 => new(400, HieuSai), _ => new(409, Trung) };
    }

    public async Task<KetQua> CuaHangSuaAsync(string id, CuaHangRequest r) =>
        await _repo.CuaHangSuaAsync(id, r) switch { 0 => new(200, null, id), 1 => new(404, "Không tìm thấy cửa hàng"), 4 => new(400, HieuSai), _ => new(409, Trung) };

    public async Task<KetQua> CuaHangXoaAsync(string id) =>
        await _repo.CuaHangXoaAsync(id) switch
        {
            0 => new(200), 1 => new(404, "Không tìm thấy cửa hàng"),
            _ => new(409, "Cửa hàng còn dữ liệu tồn kho nên không thể xóa. Hãy chuyển sang Ngừng hoạt động.")
        };

    public async Task<object> CuaHangTonKhoAsync(string id)
    {
        var dong = await _repo.CuaHangTonKhoAsync(id);
        var ds = dong.GroupBy(x => x.Ma).Select(g => new TonKhoSanPham
        {
            Id = g.Key, Ten = g.First().Ten,
            TheoSize = string.Join(", ", g.Select(x => x.Size + ": " + x.SoLuong)), Tong = g.Sum(x => x.SoLuong)
        }).ToList();
        return new { coHang = ds.Count(x => x.Tong > 0), tong = ds.Sum(x => x.Tong), ds };
    }

    public Task<List<CuaHangTon>> KiemTonKhoAsync(string maSanPham, string? mau, string? size, string? tinh, string? quan) =>
        _repo.KiemTonKhoAsync(maSanPham, mau ?? "", size ?? "", tinh ?? "", quan ?? "");

    public Task<(int, List<TonKhoDong>)> TonKhoDsAsync(string? tuKhoa, string? loaiId, string? trangThai, int trang, int soLuong) =>
        _repo.TonKhoDsAsync((tuKhoa ?? "").Trim(), loaiId ?? "", trangThai ?? "", Math.Max(1, trang), Math.Clamp(soLuong, 1, 100));

    public async Task<KetQua> DieuChinhAsync(string email, DieuChinhRequest r)
    {
        var (ma, ton) = await _repo.DieuChinhAsync("LS" + Guid.NewGuid().ToString("N"), r.MaBienThe, email, r.SoLuong, r.LyDo.Trim());
        return ma switch
        {
            0 => new(200, null, ton.ToString()),
            1 => new(404, "Không tìm thấy biến thể"),
            2 => new(400, "Tồn kho sau điều chỉnh không được âm"),
            _ => new(400, "Tài khoản chưa có hồ sơ nhân viên")
        };
    }

    public Task<List<LichSuTonKho>> LichSuAsync(string maBienThe) => _repo.LichSuAsync(maBienThe);
}
