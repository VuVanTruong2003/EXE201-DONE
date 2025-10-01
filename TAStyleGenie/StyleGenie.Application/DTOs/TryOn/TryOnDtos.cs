namespace StyleGenie.Application.Dto.TryOn;

public record TryOnRequestDto(
    long TenantId, string ClothType, bool HdMode,
    byte[] ModelJpeg, byte[] ClothJpeg, byte[]? LowerClothJpeg);

public record TryOnResultDto(long JobId, byte[] ResultJpeg);
