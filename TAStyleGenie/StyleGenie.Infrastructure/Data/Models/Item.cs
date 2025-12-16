using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace StyleGenie.Infrastructure.Data.Models;

public partial class Item
{
    [Key]
    public long Id { get; set; }

    public long? TenantId { get; set; }

    [StringLength(256)]
    public string Name { get; set; } = null!;

    public long? PrimaryImageId { get; set; }

    [StringLength(64)]
    public string? Color { get; set; }

    [StringLength(64)]
    public string? Size { get; set; }

    [StringLength(128)]
    public string? Material { get; set; }

    public string? AttributesJson { get; set; }

    public bool IsVipOnly { get; set; }

    public bool IsActive { get; set; }

    public long? CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; }

    [InverseProperty("Item")]
    public virtual ICollection<AffiliateLink> AffiliateLinks { get; set; } = new List<AffiliateLink>();

    [InverseProperty("Item")]
    public virtual ICollection<ClosetItem> ClosetItems { get; set; } = new List<ClosetItem>();

    [ForeignKey("CreatedBy")]
    [InverseProperty("Items")]
    public virtual User? CreatedByNavigation { get; set; }

    [InverseProperty("Item")]
    public virtual ICollection<ItemAttribute> ItemAttributes { get; set; } = new List<ItemAttribute>();

    [InverseProperty("Item")]
    public virtual ICollection<ItemCategory> ItemCategories { get; set; } = new List<ItemCategory>();

    [ForeignKey("PrimaryImageId")]
    [InverseProperty("Items")]
    public virtual Image? PrimaryImage { get; set; }

    [ForeignKey("TenantId")]
    [InverseProperty("Items")]
    public virtual Tenant? Tenant { get; set; }

    [ForeignKey("ItemId")]
    [InverseProperty("Items")]
    public virtual ICollection<Outfit> Outfits { get; set; } = new List<Outfit>();
}
