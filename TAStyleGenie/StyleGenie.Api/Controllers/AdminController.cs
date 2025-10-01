using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using Microsoft.EntityFrameworkCore;
using StyleGenie.Application.Credentials;
using StyleGenie.Application.Wallet;
using StyleGenie.Infrastructure.Data.Models;

namespace StyleGenie.Api.Controllers;

[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly ICredentialStore _creds;
    private readonly IWalletService _wallet;
    private readonly TryOnDbContext _db;

    public AdminController(ICredentialStore creds, IWalletService wallet, TryOnDbContext db)
    {
        _creds = creds; _wallet = wallet; _db = db;
    }

    public record SetKeyDto(string Provider, string KeyName, string SecretPlain, long? TenantId, string? UpdatedBy);

    [HttpPost("credentials/set")]
    [SwaggerOperation(Summary = "Lưu API key (mã hoá trong DB)")]
    public async Task<IActionResult> SetKey([FromBody] SetKeyDto dto)
    {
        await _creds.SetAsync(dto.TenantId, dto.Provider, dto.KeyName, dto.SecretPlain, dto.UpdatedBy);
        return Ok(new { ok = true });
    }

    [HttpPost("wallet/topup")]
    [SwaggerOperation(Summary = "Nạp credit cho tenant")]
    public async Task<IActionResult> TopUp([FromQuery] long tenantId, [FromQuery] int credits, [FromQuery] string reason = "TOPUP")
    {
        await _wallet.CreditAsync(tenantId, credits, reason, null);
        return Ok(new { ok = true });
    }

    [HttpGet("wallet/balance")]
    [SwaggerOperation(Summary = "Xem số dư credit của tenant")]
    public async Task<IActionResult> Balance([FromQuery] long tenantId)
    {
        var w = await _db.CreditWallets.AsNoTracking().FirstOrDefaultAsync(x => x.TenantId == tenantId);
        return Ok(new { tenantId, balance = w?.Balance ?? 0 });
    }
}
