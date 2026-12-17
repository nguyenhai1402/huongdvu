using Model;

namespace DAL;

public interface IHeThongRepository
{
    Task<TrangThaiHeThong> KiemTraAsync();
}

public class HeThongRepository : IHeThongRepository
{
    private readonly IDbHelper _db;
    public HeThongRepository(IDbHelper db) => _db = db;

    public async Task<TrangThaiHeThong> KiemTraAsync()
    {
        var list = await _db.QueryAsync("sp_he_thong_kiem_tra", r => new TrangThaiHeThong
        {
            TenDatabase = r.GetString(0),
            ThoiGian = r.GetDateTime(1)
        });
        return list.Single();
    }
}
