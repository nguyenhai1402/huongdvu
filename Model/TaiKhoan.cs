using System.ComponentModel.DataAnnotations;

namespace Model;

public class TaiKhoan
{
    public string Email { get; set; } = "";
    public string MatKhau { get; set; } = "";
    public string VaiTro { get; set; } = "";
    public string TrangThai { get; set; } = "";
    public string HoTen { get; set; } = "";
}

public class DangNhapRequest
{
    [Required] public string Email { get; set; } = "";
    [Required] public string MatKhau { get; set; } = "";
}

public class DangKyRequest
{
    [Required, EmailAddress, StringLength(100)] public string Email { get; set; } = "";
    [Required, StringLength(50, MinimumLength = 6)] public string MatKhau { get; set; } = "";
    [Required, StringLength(100)] public string HoTen { get; set; } = "";
    [Required, RegularExpression(@"^0\d{9}$", ErrorMessage = "SĐT phải gồm 10 số, bắt đầu bằng 0")] public string Sdt { get; set; } = "";
    [StringLength(10)] public string GioiTinh { get; set; } = "";
    public DateTime? NgaySinh { get; set; }
}
