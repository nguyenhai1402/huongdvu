using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface IDanhMucRepository
{
    Task<List<DanhMuc>> DsAsync();
    Task<(int Ma, string Id)> ThemAsync(string ten, string cha, string slug);
    Task<int> SuaAsync(string id, string ten, string slug);
    Task<int> XoaAsync(string id);
}

public class DanhMucRepository : IDanhMucRepository
{
    private readonly IDbHelper _db;
    public DanhMucRepository(IDbHelper db) => _db = db;

    public Task<List<DanhMuc>> DsAsync() => _db.QueryAsync("sp_danhmuc_ds", r => new DanhMuc
    {
        Id = r.GetString(0), Cha = r.GetString(1), Ten = r.GetString(2), DuongDan = r.GetString(3),
        Cap = r.GetInt32(4), SoSanPham = r.GetInt32(5)
    });

    public async Task<(int, string)> ThemAsync(string ten, string cha, string slug) =>
        (await _db.QueryAsync("sp_danhmuc_them", r => (r.GetInt32(0), r.GetString(1)),
            new SqlParameter("@Ten", ten), new SqlParameter("@Cha", cha), new SqlParameter("@Slug", slug))).Single();

    public async Task<int> SuaAsync(string id, string ten, string slug) =>
        (await _db.QueryAsync("sp_danhmuc_sua", r => r.GetInt32(0),
            new SqlParameter("@Ma", id), new SqlParameter("@Ten", ten), new SqlParameter("@Slug", slug))).Single();

    public async Task<int> XoaAsync(string id) =>
        (await _db.QueryAsync("sp_danhmuc_xoa", r => r.GetInt32(0), new SqlParameter("@Ma", id))).Single();
}
