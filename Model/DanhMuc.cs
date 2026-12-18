using System.ComponentModel.DataAnnotations;

namespace Model;

public class DanhMuc
{
    public string Id { get; set; } = "";
    public string Cha { get; set; } = "";
    public string Ten { get; set; } = "";
    public string DuongDan { get; set; } = "";
    public int Cap { get; set; }
    public int SoSanPham { get; set; }
}

public class DanhMucRequest
{
    [Required, StringLength(100)] public string Ten { get; set; } = "";
    public string Cha { get; set; } = "";
}
