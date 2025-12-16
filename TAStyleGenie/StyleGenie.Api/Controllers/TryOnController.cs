using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using StyleGenie.Application.TryOn;
using StyleGenie.Application.Dto.TryOn;

namespace StyleGenie.Api.Controllers;

[ApiController]
[Route("api/vto")]
public class TryOnController : ControllerBase
{
    private readonly ITryOnService _svc;
    public TryOnController(ITryOnService svc) => _svc = svc;

    [HttpPost("tryon")]
    [SwaggerOperation(
        Summary = "Thử đồ (FitRoom)",
        Description = "Gửi model/cloth (base64, map vào byte[]) và nhận ảnh kết quả base64. Block ~9–30s tuỳ HD.")]
    public async Task<ActionResult<object>> TryOn([FromBody] TryOnRequestDto dto, CancellationToken ct)
    {
        try
        {
            var res = await _svc.TryOnAsync(dto, ct);
            return Ok(new
            {
                resultImageUrl = "data:image/jpeg;base64," + Convert.ToBase64String(res.ResultJpeg)
            });
        }
        catch (UnauthorizedAccessException ex)
        {
            // ✅ Trả JSON gọn thay vì 500
            return Unauthorized(new { error = ex.Message });
        }
    }
}
