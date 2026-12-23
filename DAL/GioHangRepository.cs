using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface IGioHangRepository
{
    Task<List<GioHangItem>> GioAsync(string email);
    Task<(int Ma, bool DieuChinh)> LuuGioAsync(string email, string jsonItems, bool gop);
    Task<List<YeuThichItem>> YeuThichAsync(string email);
    Task<int> YeuThichThemAsync(string email, string anh);
    Task YeuThichXoaAsync(string email, string anh);
}

public class GioHangRepository : IGioHangRepository
{
    private readonly IDbHelper _db;
    public GioHangRepository(IDbHelper db) => _db = db;

    public Task<List<GioHangItem>> GioAsync(string email) =>
        _db.QueryAsync("sp_giohang_lay", r => new GioHangItem
        {
            MaSP = r.GetString(0), Id = r.GetString(1), Anh = r.GetString(1), Ten = r.GetString(2), Gia = r.GetDecimal(3),
            Mau = r.GetString(4), Size = r.GetString(5), SoLuong = r.GetInt32(6), TonKho = r.GetInt32(7)
        }, new SqlParameter("@Email", email));

    public async Task<(int, bool)> LuuGioAsync(string email, string jsonItems, bool gop)
    {
        var kq = (await _db.QueryAsync("sp_giohang_luu", r => (r.GetInt32(0), r.GetInt32(1) == 1),
            new SqlParameter("@Email", email), new SqlParameter("@Items", jsonItems), new SqlParameter("@Gop", gop))).Single();
        return kq;
    }

    public Task<List<YeuThichItem>> YeuThichAsync(string email) =>
        _db.QueryAsync("sp_yeuthich_ds", r => new YeuThichItem
        {
            MaSP = r.GetString(0), Id = r.GetString(1), Anh = r.GetString(1), Ten = r.GetString(2), Gia = r.GetDecimal(3)
        }, new SqlParameter("@Email", email));

    public async Task<int> YeuThichThemAsync(string email, string anh) =>
        (await _db.QueryAsync("sp_yeuthich_them", r => r.GetInt32(0), new SqlParameter("@Email", email), new SqlParameter("@Anh", anh))).Single();

    public Task YeuThichXoaAsync(string email, string anh) =>
        _db.QueryAsync("sp_yeuthich_xoa", r => r.GetInt32(0), new SqlParameter("@Email", email), new SqlParameter("@Anh", anh));
}
