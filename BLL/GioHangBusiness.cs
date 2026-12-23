using System.Text.Json;
using DAL;
using Model;

namespace BLL;

public interface IGioHangBusiness
{
    Task<GioHangKetQua> LayAsync(string email);
    Task<GioHangKetQua?> LuuAsync(string email, GioHangRequest r, bool gop);
    Task<List<YeuThichItem>> YeuThichAsync(string email);
    Task<KetQua> YeuThichThemAsync(string email, string anh);
    Task YeuThichXoaAsync(string email, string anh);
}

public class GioHangBusiness : IGioHangBusiness
{
    private readonly IGioHangRepository _repo;
    public GioHangBusiness(IGioHangRepository repo) => _repo = repo;

    private static string LinkSP(string ma) => "chitietsanpham.html?id=" + Uri.EscapeDataString(ma);

    public async Task<GioHangKetQua> LayAsync(string email)
    {
        var ds = await _repo.GioAsync(email);
        foreach (var x in ds) { x.Link = LinkSP(x.MaSP); x.Key = x.Id + "|" + x.Mau + "|" + x.Size; }
        return new GioHangKetQua { Items = ds };
    }

    // Giá và tồn kho luôn lấy từ database, không tin dữ liệu trình duyệt gửi lên
    public async Task<GioHangKetQua?> LuuAsync(string email, GioHangRequest r, bool gop)
    {
        var json = JsonSerializer.Serialize(r.Items.Select(i => new { anh = i.Anh.Trim(), mau = i.Mau.Trim(), size = i.Size.Trim(), soLuong = i.SoLuong }));
        var (ma, dieuChinh) = await _repo.LuuGioAsync(email, json, gop);
        if (ma != 0) return null;
        var kq = await LayAsync(email);
        kq.DieuChinh = dieuChinh;
        return kq;
    }

    public async Task<List<YeuThichItem>> YeuThichAsync(string email)
    {
        var ds = await _repo.YeuThichAsync(email);
        foreach (var x in ds) x.Link = LinkSP(x.MaSP);
        return ds;
    }

    public async Task<KetQua> YeuThichThemAsync(string email, string anh) =>
        await _repo.YeuThichThemAsync(email, anh.Trim()) switch
        {
            0 => new(200), 1 => new(404, "Tài khoản này không phải khách hàng"), _ => new(404, "Không tìm thấy sản phẩm")
        };

    public Task YeuThichXoaAsync(string email, string anh) => _repo.YeuThichXoaAsync(email, anh.Trim());
}
