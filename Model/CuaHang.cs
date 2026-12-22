using System.ComponentModel.DataAnnotations;

namespace Model;

public class CuaHang
{
    public string Id { get; set; } = "";
    public string ThuongHieu { get; set; } = "";
    public string Ten { get; set; } = "";
    public string DiaChi { get; set; } = "";
    public string Tinh { get; set; } = "";
    public string Quan { get; set; } = "";
    public string Sdt { get; set; } = "";
    public bool HoatDong { get; set; }
}

public class CuaHangTon : CuaHang
{
    public int SoLuong { get; set; }
}

public class CuaHangRequest
{
    [Required, StringLength(100)] public string Ten { get; set; } = "";
    [Required, StringLength(100)] public string ThuongHieu { get; set; } = "";
    [Required, StringLength(200)] public string DiaChi { get; set; } = "";
    [Required, StringLength(50)] public string Tinh { get; set; } = "";
    [Required, StringLength(50)] public string Quan { get; set; } = "";
    [Required, RegularExpression(@"^0(\s?\d){9,10}$", ErrorMessage = "SĐT bắt đầu bằng 0, gồm 10 hoặc 11 số")] public string Sdt { get; set; } = "";
    public bool HoatDong { get; set; } = true;
}

public class TonKhoSanPham { public string Id { get; set; } = ""; public string Ten { get; set; } = ""; public string TheoSize { get; set; } = ""; public int Tong { get; set; } }

public class TonKhoDong
{
    public TonKhoSp Sp { get; set; } = new();
    public TonKhoBt Bt { get; set; } = new();
}
public class TonKhoSp { public string Id { get; set; } = ""; public string Ten { get; set; } = ""; public string Sku { get; set; } = ""; }
public class TonKhoBt { public string Id { get; set; } = ""; public string Mau { get; set; } = ""; public string Size { get; set; } = ""; public string Sku { get; set; } = ""; public int TonKho { get; set; } }

public class DieuChinhRequest
{
    [Required] public string MaBienThe { get; set; } = "";
    [Range(-1000000, 1000000), RegularExpression(@"^-?[1-9]\d*$", ErrorMessage = "Số lượng điều chỉnh phải khác 0")] public int SoLuong { get; set; }
    [Required, StringLength(200)] public string LyDo { get; set; } = "";
}

public class LichSuTonKho
{
    public DateTime ThoiGian { get; set; }
    public int SoLuongDoi { get; set; }
    public int TonTruoc { get; set; }
    public int TonSau { get; set; }
    public string LyDo { get; set; } = "";
    public string Nguoi { get; set; } = "";
}
