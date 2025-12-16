// src/pages/HomePage.tsx
import { useEffect } from "react";
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
    const navigate = useNavigate();

    // Thêm class để tránh layout/wrapper ở trang khác can thiệp (nếu có)
    useEffect(() => {
        document.body.classList.add("home-no-wrapper");
        return () => document.body.classList.remove("home-no-wrapper");
    }, []);

    const pageStyle: CSSProperties = {
        minHeight: "100vh",
        width: "100%",
        margin: 0,
        padding: 0,
        display: "flex",
        alignItems: "center",
        color: "#fff",
        background:
            "radial-gradient(1200px 600px at 10% 10%, rgba(99,102,241,0.15) 0%, rgba(99,102,241,0) 60%)," +
            "radial-gradient(900px 500px at 90% 30%, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0) 60%)," +
            "linear-gradient(180deg, #0b0d12 0%, #0b0d12 100%)",
    };

    const containerStyle: CSSProperties = {
        width: "min(1100px, 92%)",
        margin: "0 auto",
        padding: "48px 0",
    };

    const gridStyle: CSSProperties = {
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 24,
    };

    const gridWide: CSSProperties = {
        ...gridStyle,
        // >= 768px thì chia 2 cột
        gridTemplateColumns: window.innerWidth >= 768 ? "1.2fr 0.8fr" : "1fr",
    };

    const titleStyle: CSSProperties = {
        margin: 0,
        marginBottom: 12,
        fontSize: 44,
        lineHeight: 1.2,
        fontWeight: 800,
    };

    const textDim: CSSProperties = {
        color: "rgba(255,255,255,0.75)",
        fontSize: 16,
        marginBottom: 24,
    };

    const cardStyle: CSSProperties = {
        background: "rgba(255,255,255,0.06)",
        backdropFilter: "blur(10px)",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        padding: 20,
    };

    const btnRow: CSSProperties = {
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
    };

    const btnBase: CSSProperties = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height: 44,
        padding: "0 18px",
        borderRadius: 10,
        fontWeight: 700,
        cursor: "pointer",
        border: "1px solid transparent",
        textDecoration: "none",
    };

    const btnPrimary: CSSProperties = {
        ...btnBase,
        background: "#1677ff",
        color: "#fff",
    };

    const btnGhost: CSSProperties = {
        ...btnBase,
        background: "transparent",
        color: "#fff",
        border: "1px solid rgba(255,255,255,0.35)",
    };

    const btnLink: CSSProperties = {
        ...btnBase,
        background: "transparent",
        color: "#a3e635",
        padding: 0,
        height: "auto",
        border: "none",
        fontWeight: 600,
    };

    const highlightCard: CSSProperties = {
        background: "rgba(255,255,255,0.05)",
        borderRadius: 14,
        padding: 18,
        cursor: "pointer",
        height: "100%",
    };

    return (
        <div style={pageStyle}>
            <div style={containerStyle}>
                {/* Hero */}
                <div style={gridWide}>
                    <div>
                        <h1 style={titleStyle}>StyleGenie — thử đồ & chăm da thông minh</h1>
                        <p style={textDim}>
                            Cá nhân hóa trải nghiệm làm đẹp với công nghệ AI: thử son/phấn nhanh, đo undertone da,
                            và quản lý routine mỗi ngày. Bắt đầu miễn phí — chỉ cần đăng ký tài khoản!
                        </p>

                        <div style={btnRow}>
                            <button style={btnPrimary} onClick={() => navigate("/login")}>
                                Đăng nhập
                            </button>
                            <button style={btnGhost} onClick={() => navigate("/register")}>
                                Đăng ký
                            </button>
                            <button style={btnLink} onClick={() => navigate("/tryon")}>
                                Dùng thử ngay →
                            </button>
                        </div>
                    </div>

                    <div style={cardStyle}>
                        <h3 style={{ marginTop: 0, marginBottom: 8 }}>Tại sao chọn StyleGenie?</h3>
                        <ul style={{ margin: 0, paddingLeft: 18, color: "rgba(255,255,255,0.85)" }}>
                            <li>Thử sản phẩm AR nhanh, chuẩn màu.</li>
                            <li>Đo undertone / skintone hỗ trợ chọn shade.</li>
                            <li>Gợi ý routine theo mục tiêu da.</li>
                            <li>Đồng bộ tài khoản, bảo mật bằng JWT.</li>
                        </ul>
                    </div>
                </div>

                {/* Highlights */}
                <div
                    style={{
                        marginTop: 36,
                        display: "grid",
                        gridTemplateColumns: "1fr",
                        gap: 16,
                    }}
                >
                    <div
                        style={highlightCard}
                        onClick={() => navigate("/tryon")}
                        onMouseOver={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.08)")}
                        onMouseOut={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)")}
                    >
                        <h4 style={{ margin: "0 0 6px 0" }}>Try-On AR</h4>
                        <p style={{ ...textDim, marginBottom: 0 }}>
                            Lên mặt tức thì, xem hợp shade hay không trước khi mua.
                        </p>
                    </div>

                    <div
                        style={highlightCard}
                        onClick={() => navigate("/skin")}
                        onMouseOver={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.08)")}
                        onMouseOut={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)")}
                    >
                        <h4 style={{ margin: "0 0 6px 0" }}>SkinTone</h4>
                        <p style={{ ...textDim, marginBottom: 0 }}>
                            Đo undertone/seasonal tone — chọn bảng màu hợp nhất.
                        </p>
                    </div>

                    <div
                        style={highlightCard}
                        onClick={() => navigate("/affiliate")}
                        onMouseOver={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.08)")}
                        onMouseOut={(e) => ((e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)")}
                    >
                        <h4 style={{ margin: "0 0 6px 0" }}>Affiliate</h4>
                        <p style={{ ...textDim, marginBottom: 0 }}>
                            Chia sẻ & theo dõi hoa hồng minh bạch, realtime.
                        </p>
                    </div>
                </div>

                <p style={{ marginTop: 24, color: "rgba(255,255,255,0.55)", fontSize: 12 }}>
                    © {new Date().getFullYear()} StyleGenie. All rights reserved.
                </p>
            </div>
        </div>
    );
}
