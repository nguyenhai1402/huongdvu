using System.Data;
using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface ITaiKhoanRepository
{
    Task<TaiKhoan?> LayAsync(string email);
    Task<bool> DangKyAsync(DangKyRequest r, string matKhauBam);
    Task<bool> DoiTrangThaiAsync(string email, string trangThai);
}

public class TaiKhoanRepository : ITaiKhoanRepository
{
    private readonly IDbHelper _db;
    public TaiKhoanRepository(IDbHelper db) => _db = db;

    public async Task<TaiKhoan?> LayAsync(string email) =>
        (await _db.QueryAsync("sp_taikhoan_lay", r => new TaiKhoan
        {
            Email = r.GetString(0), MatKhau = r.GetString(1), VaiTro = r.GetString(2),
            TrangThai = r.GetString(3), HoTen = r.GetString(4)
        }, new SqlParameter("@Email", email))).FirstOrDefault();

    public async Task<bool> DangKyAsync(DangKyRequest r, string matKhauBam) =>
        (await _db.QueryAsync("sp_khachhang_dang_ky", x => x.GetInt32(0),
            new SqlParameter("@Email", r.Email.Trim()),
            new SqlParameter("@MatKhau", matKhauBam),
            new SqlParameter("@MaKhachHang", "KH" + Guid.NewGuid().ToString("N")),
            new SqlParameter("@HoTen", r.HoTen.Trim()),
            new SqlParameter("@Sdt", r.Sdt),
            new SqlParameter("@GioiTinh", r.GioiTinh),
            new SqlParameter("@NgaySinh", SqlDbType.Date) { Value = (object?)r.NgaySinh ?? DBNull.Value })).Single() == 1;

    public async Task<bool> DoiTrangThaiAsync(string email, string trangThai) =>
        (await _db.QueryAsync("sp_taikhoan_trang_thai", x => x.GetInt32(0),
            new SqlParameter("@Email", email), new SqlParameter("@TrangThai", trangThai))).Single() > 0;
}
