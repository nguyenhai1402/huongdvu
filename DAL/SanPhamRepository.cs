using Microsoft.Data.SqlClient;
using Model;

namespace DAL;

public interface ISanPhamRepository
{
    Task<(int Tong, List<SanPham> Ds)> DsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong);
    Task<(int Ma, string Id)> ThemAsync(SanPhamRequest r, string slug, string jsonBienThe, string jsonHinhAnh);
    Task<int> SuaAsync(string id, SanPhamRequest r, string jsonBienThe, string jsonHinhAnh);
    Task<int> TrangThaiAsync(string id, bool xuatBan);
    Task<int> XoaAsync(string id);
    Task<(int Tong, List<SanPhamKhach> Ds)> KhachDsAsync(string tuKhoa, string duongDan, decimal? giaTu, decimal? giaDen, string size, string mau, string sapXep, int trang, int soLuong);
    Task<SanPham?> KhachChiTietAsync(string id);
}

public class SanPhamRepository : ISanPhamRepository
{
    private readonly IDbHelper _db;
    public SanPhamRepository(IDbHelper db) => _db = db;

    private static SqlParameter[] ThongTin(SanPhamRequest r) => new[]
    {
        new SqlParameter("@Ten", r.Ten.Trim()), new SqlParameter("@Sku", r.Sku.Trim()), new SqlParameter("@LoaiId", r.LoaiId),
        new SqlParameter("@Gia", r.Gia), new SqlParameter("@Nhan", r.Nhan ?? ""), new SqlParameter("@KhongKM", r.KhongKM),
        new SqlParameter("@MoTa", (r.MoTa ?? "").Trim())
    };

    public Task<(int, List<SanPham>)> DsAsync(string tuKhoa, string loaiId, string trangThai, int trang, int soLuong) =>
        _db.ReadAsync("sp_sanpham_ds", async r =>
        {
            await r.ReadAsync();
            var tong = r.GetInt32(0);
            await r.NextResultAsync();
            var ds = new List<SanPham>();
            while (await r.ReadAsync())
                ds.Add(new SanPham
                {
                    Id = r.GetString(0), MaSP = r.GetString(0), Ten = r.GetString(1), Sku = r.GetString(2), LoaiId = r.GetString(3),
                    Gia = r.GetDecimal(4), Nhan = r.GetString(5), KhongKM = r.GetBoolean(6), MoTa = r.GetString(7),
                    TrangThai = r.GetString(8), NgayXuatBan = r.GetString(9)
                });
            var theoMa = ds.ToDictionary(x => x.Id);
            await r.NextResultAsync();
            while (await r.ReadAsync())
                theoMa[r.GetString(0)].BienThe.Add(new BienThe
                {
                    Id = r.GetString(1), Mau = r.GetString(2), Size = r.GetString(3), Sku = r.GetString(4),
                    MaVach = r.GetString(5), Gia = r.GetDecimal(6), TonKho = r.GetInt32(7)
                });
            await r.NextResultAsync();
            while (await r.ReadAsync())
                theoMa[r.GetString(0)].HinhAnh.Add(new HinhAnhSanPham { Mau = r.GetString(1), Url = r.GetString(2) });
            return (tong, ds);
        }, new SqlParameter("@TuKhoa", tuKhoa), new SqlParameter("@LoaiId", loaiId), new SqlParameter("@TrangThai", trangThai),
           new SqlParameter("@Trang", trang), new SqlParameter("@SoLuong", soLuong));

    // 3 = trùng SKU, mã vạch hoặc biến thể (lỗi khóa duy nhất của SQL Server: 2601, 2627)
    public async Task<(int, string)> ThemAsync(SanPhamRequest r, string slug, string jsonBienThe, string jsonHinhAnh)
    {
        try
        {
            return (await _db.QueryAsync("sp_sanpham_them", x => (x.GetInt32(0), x.GetString(1)),
                ThongTin(r).Concat(new[] { new SqlParameter("@Slug", slug), new SqlParameter("@BienThe", jsonBienThe), new SqlParameter("@HinhAnh", jsonHinhAnh) }).ToArray())).Single();
        }
        catch (SqlException e) when (e.Number is 2601 or 2627) { return (3, ""); }
    }

    public async Task<int> SuaAsync(string id, SanPhamRequest r, string jsonBienThe, string jsonHinhAnh)
    {
        try
        {
            return (await _db.QueryAsync("sp_sanpham_sua", x => x.GetInt32(0),
                ThongTin(r).Concat(new[] { new SqlParameter("@Ma", id), new SqlParameter("@BienThe", jsonBienThe), new SqlParameter("@HinhAnh", jsonHinhAnh) }).ToArray())).Single();
        }
        catch (SqlException e) when (e.Number is 2601 or 2627) { return 3; }
    }

    public async Task<int> TrangThaiAsync(string id, bool xuatBan) =>
        (await _db.QueryAsync("sp_sanpham_trang_thai", x => x.GetInt32(0), new SqlParameter("@Ma", id), new SqlParameter("@XuatBan", xuatBan))).Single();

    public async Task<int> XoaAsync(string id)
    {
        try { return (await _db.QueryAsync("sp_sanpham_xoa", x => x.GetInt32(0), new SqlParameter("@Ma", id))).Single(); }
        catch (SqlException e) when (e.Number == 547) { return 3; }   // đang được bảng khác tham chiếu
    }

    public Task<(int, List<SanPhamKhach>)> KhachDsAsync(string tuKhoa, string duongDan, decimal? giaTu, decimal? giaDen, string size, string mau, string sapXep, int trang, int soLuong) =>
        _db.ReadAsync("sp_sanpham_khach_ds", async r =>
        {
            await r.ReadAsync();
            var tong = r.GetInt32(0);
            await r.NextResultAsync();
            var ds = new List<SanPhamKhach>();
            while (await r.ReadAsync())
                ds.Add(new SanPhamKhach
                {
                    Id = r.GetString(0), Ten = r.GetString(1), Gia = r.GetDecimal(2), Anh = r.GetString(3),
                    Nhan = r.GetString(4), KhongKM = r.GetBoolean(5), ConHang = r.GetInt32(6) == 1
                });
            return (tong, ds);
        }, new SqlParameter("@TuKhoa", tuKhoa), new SqlParameter("@DuongDan", duongDan),
           new SqlParameter("@GiaTu", System.Data.SqlDbType.Decimal) { Value = (object?)giaTu ?? DBNull.Value, Precision = 18, Scale = 0 },
           new SqlParameter("@GiaDen", System.Data.SqlDbType.Decimal) { Value = (object?)giaDen ?? DBNull.Value, Precision = 18, Scale = 0 },
           new SqlParameter("@Size", size), new SqlParameter("@Mau", mau), new SqlParameter("@SapXep", sapXep),
           new SqlParameter("@Trang", trang), new SqlParameter("@SoLuong", soLuong));

    public Task<SanPham?> KhachChiTietAsync(string id) =>
        _db.ReadAsync("sp_sanpham_khach_chi_tiet", async r =>
        {
            if (!await r.ReadAsync()) return null;
            var sp = new SanPham
            {
                Id = r.GetString(0), MaSP = r.GetString(0), Ten = r.GetString(1), Sku = r.GetString(2), LoaiId = r.GetString(3),
                Gia = r.GetDecimal(4), Nhan = r.GetString(5), KhongKM = r.GetBoolean(6), MoTa = r.GetString(7),
                NgayXuatBan = r.GetString(8), ThuongHieu = r.GetString(9), TrangThai = "Xuất bản"
            };
            await r.NextResultAsync();
            while (await r.ReadAsync())
                sp.BienThe.Add(new BienThe
                {
                    Id = r.GetString(0), Mau = r.GetString(1), Size = r.GetString(2), Sku = r.GetString(3),
                    MaVach = r.GetString(4), Gia = r.GetDecimal(5), TonKho = r.GetInt32(6)
                });
            await r.NextResultAsync();
            while (await r.ReadAsync()) sp.HinhAnh.Add(new HinhAnhSanPham { Mau = r.GetString(0), Url = r.GetString(1) });
            return sp;
        }, new SqlParameter("@Ma", id));
}
