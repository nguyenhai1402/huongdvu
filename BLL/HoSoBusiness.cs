using DAL;
using Model;

namespace BLL;

public interface IHoSoBusiness
{
    Task<HoSo?> LayAsync(string email);
    Task<bool> SuaAsync(string email, HoSoRequest r);
    Task<List<DiaChi>> DiaChiAsync(string email);
    Task<string?> ThemDiaChiAsync(string email, DiaChiRequest r);
    Task<bool> SuaDiaChiAsync(string email, string ma, DiaChiRequest r);
    Task<bool> XoaDiaChiAsync(string email, string ma);
    Task<bool> DoiMatKhauAsync(string email, DoiMatKhauRequest r);
}

public class HoSoBusiness : IHoSoBusiness
{
    private readonly IHoSoRepository _repo;
    private readonly ITaiKhoanRepository _taiKhoan;
    public HoSoBusiness(IHoSoRepository repo, ITaiKhoanRepository taiKhoan) { _repo = repo; _taiKhoan = taiKhoan; }

    public Task<HoSo?> LayAsync(string email) => _repo.LayAsync(email);
    public Task<bool> SuaAsync(string email, HoSoRequest r) => _repo.SuaAsync(email, r);
    public Task<List<DiaChi>> DiaChiAsync(string email) => _repo.DiaChiAsync(email);
    public Task<bool> SuaDiaChiAsync(string email, string ma, DiaChiRequest r) => _repo.LuuDiaChiAsync(email, ma, r, false);
    public Task<bool> XoaDiaChiAsync(string email, string ma) => _repo.XoaDiaChiAsync(email, ma);

    public async Task<string?> ThemDiaChiAsync(string email, DiaChiRequest r)
    {
        var ma = "DC" + Guid.NewGuid().ToString("N");
        return await _repo.LuuDiaChiAsync(email, ma, r, true) ? ma : null;
    }

    public async Task<bool> DoiMatKhauAsync(string email, DoiMatKhauRequest r)
    {
        var tk = await _taiKhoan.LayAsync(email);
        if (tk == null || !BCrypt.Net.BCrypt.Verify(r.MatKhauCu, tk.MatKhau)) return false;
        return await _repo.DoiMatKhauAsync(email, BCrypt.Net.BCrypt.HashPassword(r.MatKhauMoi));
    }
}
