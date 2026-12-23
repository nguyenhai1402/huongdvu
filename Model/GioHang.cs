using System.ComponentModel.DataAnnotations;

namespace Model;

// Id là đường dẫn ảnh đầu của sản phẩm, giữ nguyên cách web đã dùng để nhận diện sản phẩm
public class GioHangItem
{
    public string Id { get; set; } = "";
    public string MaSP { get; set; } = "";
    public string Ten { get; set; } = "";
    public decimal Gia { get; set; }
    public string Anh { get; set; } = "";
    public string Mau { get; set; } = "";
    public string Size { get; set; } = "";
    public int SoLuong { get; set; }
    public int TonKho { get; set; }
    public string Link { get; set; } = "";
    public string Key { get; set; } = "";
}

public class GioHangDong
{
    [Required, StringLength(300)] public string Anh { get; set; } = "";
    [Required, StringLength(50)] public string Mau { get; set; } = "";
    [Required, StringLength(10)] public string Size { get; set; } = "";
    [Range(1, 99)] public int SoLuong { get; set; }
}

public class GioHangRequest
{
    [Required, MaxLength(50)] public List<GioHangDong> Items { get; set; } = new();
}

public class GioHangKetQua
{
    public List<GioHangItem> Items { get; set; } = new();
    public bool DieuChinh { get; set; }
}

public class YeuThichItem
{
    public string Id { get; set; } = "";
    public string MaSP { get; set; } = "";
    public string Ten { get; set; } = "";
    public decimal Gia { get; set; }
    public string Anh { get; set; } = "";
    public string Link { get; set; } = "";
}

public class YeuThichRequest
{
    [Required, StringLength(300)] public string Anh { get; set; } = "";
}
