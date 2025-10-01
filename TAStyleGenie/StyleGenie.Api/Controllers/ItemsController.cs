using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StyleGenie.Application.Dto.Item;
using StyleGenie.Infrastructure.Data.Models;

namespace StyleGenie.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ItemController : ControllerBase
    {
        private readonly TryOnDbContext _context;

        public ItemController(TryOnDbContext context)
        {
            _context = context;
        }

        // GET: api/item
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemDetailDto>>> GetAll()
        {
            var items = await _context.Items
                .Include(i => i.PrimaryImage)
                .Include(i => i.AffiliateLinks)
                .ToListAsync();

            var result = items.Select(item => MapToDetailDto(item)).ToList();
            return Ok(result);
        }

        // GET: api/item/{id}
        [HttpGet("{id:long}")]
        public async Task<ActionResult<ItemDetailDto>> GetById(long id)
        {
            var item = await _context.Items
                .Include(i => i.PrimaryImage)
                .Include(i => i.AffiliateLinks)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null) return NotFound();
            return Ok(MapToDetailDto(item));
        }

        // POST: api/item
        [HttpPost]
        public async Task<ActionResult<ItemDetailDto>> Create(ItemCreateDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1. Tạo Item
                var item = new Item
                {
                    TenantId = dto.TenantId,
                    Name = dto.Name,
                    Color = dto.Color,
                    Size = dto.Size,
                    Material = dto.Material,
                    PrimaryImageId = dto.PrimaryImageId,
                    IsVipOnly = dto.IsVipOnly,
                    IsActive = dto.IsActive,
                    CreatedBy = dto.CreatedBy,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Items.Add(item);
                await _context.SaveChangesAsync();

                // 2. Nếu có Affiliate link thì lưu
                if (!string.IsNullOrEmpty(dto.AffiliateUrl))
                {
                    var link = new AffiliateLink
                    {
                        ItemId = item.Id,
                        UserId = dto.CreatedBy,
                        Url = dto.AffiliateUrl,
                        CommissionRate = dto.CommissionRate
                    };
                    _context.AffiliateLinks.Add(link);
                    await _context.SaveChangesAsync();
                }

                await transaction.CommitAsync();

                // 3. Load lại item đầy đủ
                var created = await _context.Items
                    .Include(i => i.PrimaryImage)
                    .Include(i => i.AffiliateLinks)
                    .FirstOrDefaultAsync(i => i.Id == item.Id);

                return CreatedAtAction(nameof(GetById), new { id = item.Id }, MapToDetailDto(created!));
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Create item failed", error = ex.Message });
            }
        }

        // PUT: api/item/{id}
        [HttpPut("{id:long}")]
        public async Task<ActionResult<ItemDetailDto>> Update(long id, ItemUpdateDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var item = await _context.Items
                    .Include(i => i.AffiliateLinks)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (item == null) return NotFound();

                // Update core info
                item.Name = dto.Name;
                item.Color = dto.Color;
                item.Size = dto.Size;
                item.Material = dto.Material;
                item.IsVipOnly = dto.IsVipOnly;
                item.IsActive = dto.IsActive;
                item.PrimaryImageId = dto.PrimaryImageId;

                // Update Affiliate link (chỉ giữ 1 link chính cho đơn giản)
                var link = item.AffiliateLinks.FirstOrDefault();
                if (link == null && !string.IsNullOrEmpty(dto.AffiliateUrl))
                {
                    _context.AffiliateLinks.Add(new AffiliateLink
                    {
                        ItemId = item.Id,
                        Url = dto.AffiliateUrl,
                        CommissionRate = dto.CommissionRate
                    });
                }
                else if (link != null)
                {
                    link.Url = dto.AffiliateUrl ?? link.Url;
                    link.CommissionRate = dto.CommissionRate ?? link.CommissionRate;
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Load lại đầy đủ
                var updated = await _context.Items
                    .Include(i => i.PrimaryImage)
                    .Include(i => i.AffiliateLinks)
                    .FirstOrDefaultAsync(i => i.Id == id);

                return Ok(MapToDetailDto(updated!));
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Update item failed", error = ex.Message });
            }
        }

        // DELETE: api/item/{id}
        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(long id)
        {
            var item = await _context.Items
                .Include(i => i.AffiliateLinks)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null) return NotFound();

            // Xóa links trước
            _context.AffiliateLinks.RemoveRange(item.AffiliateLinks);
            _context.Items.Remove(item);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ===== Helper mapper =====
        private static ItemDetailDto MapToDetailDto(Item item)
        {
            return new ItemDetailDto
            {
                Id = item.Id,
                Name = item.Name,
                Color = item.Color,
                Size = item.Size,
                Material = item.Material,
                IsVipOnly = item.IsVipOnly,
                IsActive = item.IsActive,
                CreatedAt = item.CreatedAt,

                PrimaryImage = item.PrimaryImage == null ? null : new ImageDto
                {
                    Id = item.PrimaryImage.Id,
                    Url = item.PrimaryImage.Url,
                    ContentType = item.PrimaryImage.ContentType
                },

                AffiliateLinks = item.AffiliateLinks.Select(a => new AffiliateLinkDto
                {
                    Id = a.Id,
                    Url = a.Url,
                    CommissionRate = a.CommissionRate,
                    ClickCount = a.ClickCount,
                    ConversionCount = a.ConversionCount
                }).ToList()
            };
        }
    }
}
