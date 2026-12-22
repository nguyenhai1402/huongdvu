using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface IKhoRepository
{
    Task<List<CuaHang>> CuaHangDsAsync(string thuongHieu, bool chiHoatDong);
    Task<(int Ma, string Id)> CuaHangThemAsync(CuaHangRequest r);
    Task<int> CuaHangSuaAsync(string id, CuaHangRequest r);
    Task<int> CuaHangXoaAsync(string id);
    Task<List<(string Ma, string Ten, string Size, int SoLuong)>> CuaHangTonKhoAsync(string id);
    Task<List<CuaHangTon>> KiemTonKhoAsync(string maSanPham, string mau, string size, string tinh, string quan);
    Task<(int Tong, List<TonKhoDong> Ds)> TonKhoDsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong);
    Task<(int Ma, int Ton)> DieuChinhAsync(string maLichSu, string maBienThe, string email, int soLuong, string lyDo);
    Task<List<LichSuTonKho>> LichSuAsync(string maBienThe);
}

public class KhoRepository : IKhoRepository
{
    private readonly IDbHelper _db;
    public KhoRepository(IDbHelper db) => _db = db;

    private static CuaHang DocCuaHang(SqlDataReader r) => new()
    {
        Id = r.GetString(0), ThuongHieu = r.GetString(1), Ten = r.GetString(2), DiaChi = r.GetString(3),
        Tinh = r.GetString(4), Quan = r.GetString(5), Sdt = r.GetString(6), HoatDong = r.GetInt32(7) == 1
    };

    private static SqlParameter[] ThongTin(CuaHangRequest r) => new[]
    {
        new SqlParameter("@Ten", r.Ten.Trim()), new SqlParameter("@ThuongHieu", r.ThuongHieu.Trim()), new SqlParameter("@DiaChi", r.DiaChi.Trim()),
        new SqlParameter("@Tinh", r.Tinh.Trim()), new SqlParameter("@Quan", r.Quan.Trim()), new SqlParameter("@Sdt", r.Sdt.Trim()),
        new SqlParameter("@HoatDong", r.HoatDong)
    };

    public Task<List<CuaHang>> CuaHangDsAsync(string thuongHieu, bool chiHoatDong) =>
        _db.QueryAsync("sp_cuahang_ds", DocCuaHang, new SqlParameter("@ThuongHieu", thuongHieu), new SqlParameter("@ChiHoatDong", chiHoatDong));

    public async Task<(int, string)> CuaHangThemAsync(CuaHangRequest r) =>
        (await _db.QueryAsync("sp_cuahang_them", x => (x.GetInt32(0), x.GetString(1)), ThongTin(r))).Single();

    public async Task<int> CuaHangSuaAsync(string id, CuaHangRequest r) =>
        (await _db.QueryAsync("sp_cuahang_sua", x => x.GetInt32(0), ThongTin(r).Append(new SqlParameter("@Ma", id)).ToArray())).Single();

    public async Task<int> CuaHangXoaAsync(string id) =>
        (await _db.QueryAsync("sp_cuahang_xoa", x => x.GetInt32(0), new SqlParameter("@Ma", id))).Single();

    public Task<List<(string, string, string, int)>> CuaHangTonKhoAsync(string id) =>
        _db.QueryAsync("sp_cuahang_ton_kho", r => (r.GetString(0), r.GetString(1), r.GetString(2), r.GetInt32(3)), new SqlParameter("@Ma", id));

    public Task<List<CuaHangTon>> KiemTonKhoAsync(string maSanPham, string mau, string size, string tinh, string quan) =>
        _db.QueryAsync("sp_cuahang_kiem_ton_kho", r =>
        {
            var c = DocCuaHang(r);
            return new CuaHangTon { Id = c.Id, ThuongHieu = c.ThuongHieu, Ten = c.Ten, DiaChi = c.DiaChi, Tinh = c.Tinh, Quan = c.Quan, Sdt = c.Sdt, HoatDong = true, SoLuong = r.GetInt32(8) };
        }, new SqlParameter("@MaSanPham", maSanPham), new SqlParameter("@Mau", mau), new SqlParameter("@Size", size),
           new SqlParameter("@Tinh", tinh), new SqlParameter("@Quan", quan));

    public Task<(int, List<TonKhoDong>)> TonKhoDsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong) =>
        _db.ReadAsync("sp_tonkho_ds", async r =>
        {
            await r.ReadAsync();
            var tong = r.GetInt32(0);
            await r.NextResultAsync();
            var ds = new List<TonKhoDong>();
            while (await r.ReadAsync())
                ds.Add(new TonKhoDong
                {
                    Sp = new TonKhoSp { Id = r.GetString(0), Ten = r.GetString(1), Sku = r.GetString(2) },
                    Bt = new TonKhoBt { Id = r.GetString(3), Mau = r.GetString(4), Size = r.GetString(5), Sku = r.GetString(6), TonKho = r.GetInt32(7) }
                });
            return (tong, ds);
        }, new SqlParameter("@TuKhoa", tuKhoa), new SqlParameter("@LoaiId", loaiId), new SqlParameter("@TrangThai", trangThai),
           new SqlParameter("@Trang", trang), new SqlParameter("@SoLuong", soLuong));

    public async Task<(int, int)> DieuChinhAsync(string maLichSu, string maBienThe, string email, int soLuong, string lyDo) =>
        (await _db.QueryAsync("sp_tonkho_dieu_chinh", r => (r.GetInt32(0), r.GetInt32(1)),
            new SqlParameter("@MaLichSu", maLichSu), new SqlParameter("@MaBienThe", maBienThe), new SqlParameter("@Email", email),
            new SqlParameter("@SoLuong", soLuong), new SqlParameter("@LyDo", lyDo))).Single();

    public Task<List<LichSuTonKho>> LichSuAsync(string maBienThe) =>
        _db.QueryAsync("sp_tonkho_lich_su", r => new LichSuTonKho
        {
            ThoiGian = r.GetDateTime(0), SoLuongDoi = r.GetInt32(1), TonTruoc = r.GetInt32(2), TonSau = r.GetInt32(3),
            LyDo = r.GetString(4), Nguoi = r.GetString(5)
        }, new SqlParameter("@MaBienThe", maBienThe));
}
