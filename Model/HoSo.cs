using System.ComponentModel.DataAnnotations;

namespace Model;

public class HoSoRequest
{
    [Required, StringLength(100)] public string HoTen { get; set; } = "";
    [Required, RegularExpression(@"^0\d{9}$", ErrorMessage = "SĐT phải gồm 10 số, bắt đầu bằng 0")] public string Sdt { get; set; } = "";
    [StringLength(10)] public string GioiTinh { get; set; } = "";
    public DateTime? NgaySinh { get; set; }
}

public class HoSo : HoSoRequest
{
    public string Email { get; set; } = "";
}

public class DiaChiRequest
{
    [Required, StringLength(100)] public string TenNguoiNhan { get; set; } = "";
    [Required, RegularExpression(@"^0\d{9}$", ErrorMessage = "SĐT phải gồm 10 số, bắt đầu bằng 0")] public string Sdt { get; set; } = "";
    [Required, StringLength(200)] public string DiaChiChiTiet { get; set; } = "";
    public bool MacDinh { get; set; }
}

public class DiaChi : DiaChiRequest
{
    public string MaDiaChi { get; set; } = "";
}

public class DoiMatKhauRequest
{
    [Required] public string MatKhauCu { get; set; } = "";
    [Required, StringLength(50, MinimumLength = 6)] public string MatKhauMoi { get; set; } = "";
}
