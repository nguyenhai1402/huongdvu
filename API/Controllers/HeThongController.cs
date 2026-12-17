using BLL;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/he-thong")]
public class HeThongController : ControllerBase
{
    private readonly IHeThongBusiness _business;
    public HeThongController(IHeThongBusiness business) => _business = business;

    [HttpGet("kiem-tra")]
    public async Task<IActionResult> KiemTra() => Ok(await _business.KiemTraAsync());
}
