using BLL;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers;

[ApiController]
[Route("api/danh-muc")]
public class DanhMucController : ControllerBase
{
    private readonly IDanhMucBusiness _business;
    public DanhMucController(IDanhMucBusiness business) => _business = business;

    private IActionResult Tra(KetQua kq) => kq.Ma switch
    {
        200 => Ok(new { id = kq.Id }),
        404 => NotFound(new { message = kq.Loi }),
        400 => BadRequest(new { message = kq.Loi }),
        _ => Conflict(new { message = kq.Loi })
    };

    [HttpGet]   // công khai: web khách cũng cần cây danh mục
    public async Task<IActionResult> Ds() => Ok(await _business.DsAsync());

    [Authorize(Roles = "QUANTRI"), HttpPost]
    public async Task<IActionResult> Them(DanhMucRequest r) => Tra(await _business.ThemAsync(r));

    [Authorize(Roles = "QUANTRI"), HttpPut("{id}")]
    public async Task<IActionResult> Sua(string id, DanhMucRequest r) => Tra(await _business.SuaAsync(id, r));

    [Authorize(Roles = "QUANTRI"), HttpDelete("{id}")]
    public async Task<IActionResult> Xoa(string id) => Tra(await _business.XoaAsync(id));
}
