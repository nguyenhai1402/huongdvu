namespace API.Middleware;

public class XuLyLoiMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<XuLyLoiMiddleware> _logger;

    public XuLyLoiMiddleware(RequestDelegate next, ILogger<XuLyLoiMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try { await _next(context); }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xử lý {Path}", context.Request.Path);
            if (context.Response.HasStarted) throw;
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new { message = "Có lỗi xảy ra, vui lòng thử lại." });
        }
    }
}
