import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiGet, apiPost } from "../api/client";
import {
  Plus,
  Zap,
  Crown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wand2,
  Palette,
  Menu,
  X,
} from "lucide-react";

/* =========================================================
   Helper function cn()
   ========================================================= */
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =========================================================
   UI COMPONENTS INLINE
   ========================================================= */

// Button
function Button({
  children,
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition disabled:opacity-50 disabled:pointer-events-none";
  const variants: Record<string, string> = {
    default: "bg-pink-500 text-white hover:bg-pink-600",
    outline: "border border-gray-300 bg-white hover:bg-gray-50 text-gray-700",
    ghost: "bg-transparent hover:bg-gray-100 text-gray-700",
  };
  const sizes: Record<string, string> = {
    default: "px-4 py-2",
    sm: "px-3 py-1 text-sm",
    lg: "px-6 py-3 text-lg",
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

// Card
function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-white border rounded-lg shadow-sm", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function CardContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-4", className)} {...props}>
      {children}
    </div>
  );
}

// Navigation (navbar)
function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { href: "/", label: "Trang chủ", icon: Sparkles },
    { href: "/virtual-tryon", label: "Thử đồ ảo", icon: Wand2 },
    { href: "/outfit-mixer", label: "Phối đồ", icon: Palette },
    { href: "/pricing", label: "Gói VIP", icon: Crown },
  ];

  return (
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              StyleGenie
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-pink-50 text-pink-600"
                      : "text-gray-600 hover:text-pink-600 hover:bg-pink-50"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile nav */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                      "flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-pink-50 text-pink-600"
                        : "text-gray-600 hover:text-pink-600 hover:bg-pink-50"
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

/* =========================================================
   MAIN PAGE: TRYON
   ========================================================= */

type Item = {
  id: number;
  name: string;
  color?: string;
  size?: string;
  material?: string;
  isVipOnly: boolean;
  isActive: boolean;
  createdAt: string;
  primaryImage?: {
    id: number;
    url: string;
    contentType: string;
  };
};

type TryOnResp = { resultImageUrl: string } | { taskId: string };

export default function TryOn() {
  const [selectedModel, setSelectedModel] = useState<File | null>(null);
  const [previewModel, setPreviewModel] = useState<string | null>(null);

  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Record<string, Item | null>>({
    upper: null,
    lower: null,
    dress: null,
    outerwear: null,
    accessories: null,
  });

  const [selectedCategory, setSelectedCategory] = useState("upper");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);

  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Item[]>("/api/Item")
      .then(setItems)
      .catch(() => setError("Không tải được danh sách sản phẩm"));
  }, []);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1] || "");
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

  const urlToBase64 = async (url: string): Promise<string> => {
    const resp = await fetch(url);
    const blob = await resp.blob();
    const file = new File([blob], "image.jpg", { type: blob.type });
    return await fileToBase64(file);
  };

  const handleModelSelect = (file: File | null) => {
    setSelectedModel(file);
    setPreviewModel(file ? URL.createObjectURL(file) : null);
  };

  const handleTryOn = async () => {
    setError(null);
    setResultUrl(null);
    if (!selectedModel || !selected.upper) {
      setError("Chọn đủ ảnh model và ít nhất một sản phẩm (áo).");
      return;
    }
    try {
      setLoading(true);
      const modelB64 = await fileToBase64(selectedModel);
      const clothUrl = selected.upper.primaryImage?.url;
      if (!clothUrl) throw new Error("Sản phẩm không có ảnh");
      const clothB64 = await urlToBase64(clothUrl);

      const body = {
        tenantId: 8,
        clothType: "upper",
        hdMode: false,
        modelJpeg: modelB64,
        clothJpeg: clothB64,
      };

      const resp = await apiPost<TryOnResp>("/api/vto/tryon", body);
      if ("resultImageUrl" in resp) setResultUrl(resp.resultImageUrl);
    } catch (e: any) {
      setError(e?.message || "Lỗi không xác định.");
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: "upper", label: "Áo" },
    { id: "lower", label: "Quần" },
    { id: "dress", label: "Váy" },
    { id: "outerwear", label: "Áo khoác" },
    { id: "accessories", label: "Phụ kiện" },
  ];

  const filteredItems = items;
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="flex pt-16">
        {/* Left */}
        <div className="w-1/2 border-r border-gray-200 p-6 flex flex-col gap-6">
          {/* Upload model */}
          <Card>
            <CardContent className="p-6 text-center">
              <h3 className="font-semibold mb-4">Ảnh dáng người</h3>
              <label
                htmlFor="upload-model"
                className="w-40 h-52 mx-auto flex items-center justify-center border-2 border-dashed border-pink-400 rounded-lg cursor-pointer hover:bg-pink-50 transition"
              >
                {previewModel ? (
                  <img
                    src={previewModel}
                    alt="preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Plus className="w-10 h-10 text-pink-400" />
                )}
              </label>
              <input
                id="upload-model"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleModelSelect(e.target.files?.[0] || null)}
              />
            </CardContent>
          </Card>

          {/* Preview */}
          <Card className="flex-1">
            <CardContent className="p-6 text-center">
              {loading && <div className="text-pink-600">Đang xử lý...</div>}
              {error && <div className="text-red-500">{error}</div>}
              {resultUrl && (
                <img
                  src={resultUrl}
                  alt="result"
                  className="max-w-full rounded-lg mx-auto"
                />
              )}
              {!loading && !resultUrl && (
                <div className="text-gray-400">Chưa có kết quả thử đồ</div>
              )}

              <Button
                className="mt-4 bg-gradient-to-r from-pink-500 to-purple-500"
                onClick={handleTryOn}
                disabled={loading}
              >
                <Zap className="w-4 h-4 mr-2" /> Thử đồ ngay
              </Button>
            </CardContent>
          </Card>

          {/* Selected items */}
          <Card>
            <CardContent className="grid grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="border p-2 rounded-lg">
                  <h4 className="text-sm font-semibold mb-2">{cat.label}</h4>
                  {selected[cat.id] ? (
                    <div>
                      <img
                        src={selected[cat.id]?.primaryImage?.url}
                        alt={selected[cat.id]?.name}
                        className="w-16 h-16 rounded object-cover mx-auto mb-2"
                      />
                      <p className="text-xs text-gray-600 truncate">
                        {selected[cat.id]?.name}
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400 text-center">
                      Chưa chọn
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right */}
        <div className="w-1/2 p-6 flex flex-col gap-6">
          {/* Filter */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((c) => (
              <Button
                key={c.id}
                variant={selectedCategory === c.id ? "default" : "outline"}
                onClick={() => {
                  setSelectedCategory(c.id);
                  setCurrentPage(1);
                }}
              >
                {c.label}
              </Button>
            ))}
          </div>

          {/* Products */}
          <div className="grid grid-cols-2 gap-4">
            {paginatedItems.map((item) => (
              <Card
                key={item.id}
                className={cn(
                  "cursor-pointer hover:scale-105 transition",
                  selected[selectedCategory]?.id === item.id
                    ? "ring-2 ring-pink-500"
                    : ""
                )}
                onClick={() =>
                  setSelected((prev) => ({ ...prev, [selectedCategory]: item }))
                }
              >
                <CardContent className="p-4 flex gap-3">
                  <div
                    className="w-16 h-16 rounded border bg-gray-100"
                    style={{
                      backgroundImage: item.primaryImage?.url
                        ? `url(${item.primaryImage.url})`
                        : undefined,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{item.name}</h4>
                    <p className="text-sm text-gray-500">{item.material}</p>
                    <p className="text-sm text-gray-500">{item.size}</p>
                  </div>
                  {item.isVipOnly && <Crown className="w-4 h-4 text-yellow-500" />}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-4 mt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-gray-600">
              Trang {currentPage} / {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
