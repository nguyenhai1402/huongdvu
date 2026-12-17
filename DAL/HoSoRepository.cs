using System.Data;
using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface IHoSoRepository
{
    Task<HoSo?> LayAsync(string email);
    Task<bool> SuaAsync(string email, HoSoRequest r);
    Task<List<DiaChi>> DiaChiAsync(string email);
    Task<bool> LuuDiaChiAsync(string email, string ma, DiaChiRequest r, bool themMoi);
    Task<bool> XoaDiaChiAsync(string email, string ma);
    Task<bool> DoiMatKhauAsync(string email, string matKhauBam);
}

public class HoSoRepository : IHoSoRepository
{
    private readonly IDbHelper _db;
    public HoSoRepository(IDbHelper db) => _db = db;

    private static SqlParameter P(string ten, object? giaTri) => new(ten, giaTri ?? DBNull.Value);

    private async Task<bool> Chay(string sp, params SqlParameter[] p) =>
        (await _db.QueryAsync(sp, r => r.GetInt32(0), p)).Single() > 0;

    public async Task<HoSo?> LayAsync(string email) =>
        (await _db.QueryAsync("sp_hoso_lay", r => new HoSo
        {
            Email = r.GetString(0), HoTen = r.GetString(1), Sdt = r.GetString(2), GioiTinh = r.GetString(3),
            NgaySinh = r.IsDBNull(4) ? null : r.GetDateTime(4)
        }, P("@Email", email))).FirstOrDefault();

    public Task<bool> SuaAsync(string email, HoSoRequest r) => Chay("sp_hoso_sua",
        P("@Email", email), P("@HoTen", r.HoTen.Trim()), P("@Sdt", r.Sdt), P("@GioiTinh", r.GioiTinh),
        new SqlParameter("@NgaySinh", SqlDbType.Date) { Value = (object?)r.NgaySinh ?? DBNull.Value });

    public Task<List<DiaChi>> DiaChiAsync(string email) =>
        _db.QueryAsync("sp_diachi_ds", r => new DiaChi
        {
            MaDiaChi = r.GetString(0), TenNguoiNhan = r.GetString(1), Sdt = r.GetString(2),
            DiaChiChiTiet = r.GetString(3), MacDinh = r.GetBoolean(4)
        }, P("@Email", email));

    public Task<bool> LuuDiaChiAsync(string email, string ma, DiaChiRequest r, bool themMoi) => Chay("sp_diachi_luu",
        P("@Email", email), P("@MaDiaChi", ma), P("@Ten", r.TenNguoiNhan.Trim()), P("@Sdt", r.Sdt),
        P("@DiaChi", r.DiaChiChiTiet.Trim()), P("@MacDinh", r.MacDinh), P("@ThemMoi", themMoi));

    public Task<bool> XoaDiaChiAsync(string email, string ma) => Chay("sp_diachi_xoa", P("@Email", email), P("@MaDiaChi", ma));

    public Task<bool> DoiMatKhauAsync(string email, string matKhauBam) =>
        Chay("sp_taikhoan_doi_mat_khau", P("@Email", email), P("@MatKhau", matKhauBam));
}
