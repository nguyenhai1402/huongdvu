using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using DAL;
using Model;

namespace BLL;

// Loi: null nếu thành công; Ma: 404, 400 hoặc 409
public record KetQua(int Ma, string? Loi = null, string? Id = null);

public interface IDanhMucBusiness
{
    Task<List<DanhMuc>> DsAsync();
    Task<KetQua> ThemAsync(DanhMucRequest r);
    Task<KetQua> SuaAsync(string id, DanhMucRequest r);
    Task<KetQua> XoaAsync(string id);
}

public class DanhMucBusiness : IDanhMucBusiness
{
    private readonly IDanhMucRepository _repo;
    public DanhMucBusiness(IDanhMucRepository repo) => _repo = repo;

    public Task<List<DanhMuc>> DsAsync() => _repo.DsAsync();

    public async Task<KetQua> ThemAsync(DanhMucRequest r)
    {
        var (ma, id) = await _repo.ThemAsync(r.Ten.Trim(), r.Cha ?? "", TaoSlug(r.Ten));
        return ma switch
        {
            0 => new(200, null, id),
            1 => new(404, "Không tìm thấy danh mục cha"),
            2 => new(400, "Danh mục cha đã ở cấp 3, không thể thêm danh mục con"),
            _ => new(409, "Tên danh mục đã tồn tại trong cùng danh mục cha")
        };
    }

    public async Task<KetQua> SuaAsync(string id, DanhMucRequest r) =>
        await _repo.SuaAsync(id, r.Ten.Trim(), TaoSlug(r.Ten)) switch
        {
            0 => new(200),
            1 => new(404, "Không tìm thấy danh mục"),
            _ => new(409, "Tên danh mục đã tồn tại trong cùng danh mục cha")
        };

    public async Task<KetQua> XoaAsync(string id) =>
        await _repo.XoaAsync(id) switch
        {
            0 => new(200),
            1 => new(404, "Không tìm thấy danh mục"),
            2 => new(400, "Danh mục còn danh mục con, hãy xóa hoặc chuyển chúng trước"),
            _ => new(409, "Danh mục còn sản phẩm, hãy chuyển sản phẩm sang danh mục khác trước")
        };

    // "Áo Sơ Mi" -> "ao-so-mi"
    private static string TaoSlug(string ten)
    {
        var s = ten.Trim().ToLowerInvariant().Replace('đ', 'd').Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in s)
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) sb.Append(c);
        var slug = Regex.Replace(sb.ToString(), "[^a-z0-9]+", "-").Trim('-');
        return slug.Length == 0 ? "danh-muc" : slug.Length > 100 ? slug[..100] : slug;
    }
}
