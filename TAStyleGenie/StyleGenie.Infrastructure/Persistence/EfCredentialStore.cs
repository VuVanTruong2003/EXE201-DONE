using Microsoft.EntityFrameworkCore;
using StyleGenie.Application.Credentials;
using StyleGenie.Application.Security;
using StyleGenie.Infrastructure.Data.Models;

namespace StyleGenie.Infrastructure.Persistence;

public sealed class EfCredentialStore : ICredentialStore
{
    private readonly TryOnDbContext _db;
    private readonly ICrypto _crypto;

    public EfCredentialStore(TryOnDbContext db, ICrypto crypto)
    {
        _db = db; _crypto = crypto;
    }

    public async Task SetAsync(long? tenantId, string provider, string keyName, string secretPlain, string? updatedBy)
    {
        var row = await _db.ApiCredentials.FirstOrDefaultAsync(x =>
            x.TenantId == tenantId && x.Provider == provider && x.KeyName == keyName);

        var cipher = _crypto.Encrypt(secretPlain);
        if (row == null)
        {
            row = new ApiCredential
            {
                TenantId = tenantId,
                Provider = provider,
                KeyName = keyName,
                SecretCipher = cipher,
                UpdatedAt = DateTime.UtcNow,
                UpdatedBy = updatedBy
            };
            _db.ApiCredentials.Add(row);
        }
        else
        {
            row.SecretCipher = cipher;
            row.UpdatedAt = DateTime.UtcNow;
            row.UpdatedBy = updatedBy;
        }
        await _db.SaveChangesAsync();
    }

    public async Task<string?> GetAsync(long? tenantId, string provider, string keyName)
    {
        var row = await _db.ApiCredentials.AsNoTracking()
                    .FirstOrDefaultAsync(x => x.TenantId == tenantId && x.Provider == provider && x.KeyName == keyName)
                 ?? await _db.ApiCredentials.AsNoTracking()
                    .FirstOrDefaultAsync(x => x.TenantId == null && x.Provider == provider && x.KeyName == keyName);
        return row == null ? null : _crypto.Decrypt(row.SecretCipher);
    }
}
