using System.ComponentModel.DataAnnotations;

namespace Model;

public class BienThe
{
    public string Id { get; set; } = "";
    [Required, StringLength(50)] public string Mau { get; set; } = "";
    [Required, StringLength(10)] public string Size { get; set; } = "";
    [Required, StringLength(50)] public string Sku { get; set; } = "";
    [Required, StringLength(30)] public string MaVach { get; set; } = "";
    [Range(1, 999999999999)] public decimal Gia { get; set; }
    [Range(0, int.MaxValue)] public int TonKho { get; set; }
}

public class HinhAnhSanPham
{
    public string Mau { get; set; } = "";
    [Required, StringLength(300)] public string Url { get; set; } = "";
}

public class SanPhamRequest
{
    [Required, StringLength(200)] public string Ten { get; set; } = "";
    [Required, StringLength(50)] public string Sku { get; set; } = "";
    [Required] public string LoaiId { get; set; } = "";
    [Range(1, 999999999999)] public decimal Gia { get; set; }
    [StringLength(20)] public string Nhan { get; set; } = "";
    public bool KhongKM { get; set; }
    [StringLength(3000)] public string MoTa { get; set; } = "";
    [Required, MinLength(1, ErrorMessage = "Cần ít nhất một biến thể")] public List<BienThe> BienThe { get; set; } = new();
    public List<HinhAnhSanPham> HinhAnh { get; set; } = new();
}

public class SanPham
{
    public string Id { get; set; } = "";
    public string MaSP { get; set; } = "";
    public string Ten { get; set; } = "";
    public string Sku { get; set; } = "";
    public string LoaiId { get; set; } = "";
    public decimal Gia { get; set; }
    public string Nhan { get; set; } = "";
    public bool KhongKM { get; set; }
    public string MoTa { get; set; } = "";
    public string TrangThai { get; set; } = "";
    public string NgayXuatBan { get; set; } = "";
    public string ThuongHieu { get; set; } = "";
    public List<BienThe> BienThe { get; set; } = new();
    public List<HinhAnhSanPham> HinhAnh { get; set; } = new();
}

public class SanPhamKhach
{
    public string Id { get; set; } = "";
    public string Ten { get; set; } = "";
    public decimal Gia { get; set; }
    public string Anh { get; set; } = "";
    public string Nhan { get; set; } = "";
    public bool KhongKM { get; set; }
    public bool ConHang { get; set; }
}
