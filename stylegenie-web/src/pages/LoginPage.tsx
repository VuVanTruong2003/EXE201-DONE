// src/pages/HomePage.tsx
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAuth } from "../contexts/AuthContext";
import GoogleLoginButton from "../components/GoogleLoginButton";

const homeGlobalCss = `
html, body, #root { height: 100%; }

body.home-no-wrapper {
  margin: 0;
  padding: 0;
  width: 100vw;
  overflow-x: hidden;
}

/* gỡ mọi khung hẹp do layout cũ */
body.home-no-wrapper #root > div {
  max-width: none !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}
`;

export default function HomePage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.body.classList.add("home-no-wrapper");
        return () => document.body.classList.remove("home-no-wrapper");
    }, []);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false); // 👈 toggle xem mật khẩu
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const redirectByRoleId = (roleId?: number | null) => {
        switch (roleId) {
            case 1: navigate("/admin-home"); break;
            case 2: navigate("/staff-home"); break;
            case 3:
            default: navigate("/user-home"); break;
        }
    };

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email || !password) {
            setError("Vui lòng nhập email và mật khẩu.");
            return;
        }
        setSubmitting(true);
        try {
            const { token, user } = await authApi.loginWithEmail(email.trim(), password);
            login(token, user);
            redirectByRoleId(user.roleId);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Đăng nhập thất bại. Vui lòng thử lại.";
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    // ---- styles
    const page: CSSProperties = {
        minHeight: "100svh",
        width: "100vw",
        position: "relative",
        margin: 0,
        padding: 0,
        display: "grid",
        placeItems: "center",
        background:
            "radial-gradient(1200px 600px at 10% 10%, rgba(99,102,241,0.15) 0%, rgba(99,102,241,0) 60%)," +
            "radial-gradient(900px 500px at 90% 30%, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0) 60%)," +
            "linear-gradient(180deg, #0b0d12 0%, #0b0d12 100%)",
        color: "#fff",
        overflowX: "hidden",
    };

    const card: CSSProperties = {
        width: "min(420px, 92vw)",
        background: "rgba(255,255,255,0.06)",
        backdropFilter: "blur(10px)",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        padding: 20,
    };

    const title: CSSProperties = { margin: "0 0 8px 0", fontSize: 28, fontWeight: 800 };
    const dim: CSSProperties = { color: "rgba(255,255,255,0.75)" };

    const input: CSSProperties = {
        width: "100%",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid #d1d5db",
        background: "#fff",
        color: "#111",
    };

    const inputWrap: CSSProperties = {
        position: "relative",
        width: "100%",
    };

    const toggleBtn: CSSProperties = {
        position: "absolute",
        right: 8,
        top: "50%",
        transform: "translateY(-50%)",
        background: "transparent",
        border: "none",
        color: "#2563eb",
        fontWeight: 600,
        cursor: "pointer",
        padding: "4px 6px",
        lineHeight: 1,
    };

    const btn: CSSProperties = {
        width: "100%",
        padding: "10px 14px",
        borderRadius: 10,
        border: "none",
        background: "#1677ff",
        color: "#fff",
        fontWeight: 700,
        cursor: "pointer",
    };

    return (
        <>
            <style>{homeGlobalCss}</style>

            <div style={page}>
                <div style={card}>
                    <h2 style={title}>Đăng nhập</h2>
                    <p style={{ ...dim, marginTop: 0 }}>Sử dụng email và mật khẩu của bạn</p>

                    <form onSubmit={handleEmailLogin} style={{ display: "grid", gap: 12, marginTop: 12 }}>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={input}
                            required
                            autoComplete="email"
                            inputMode="email"
                        />

                        {/* Ô mật khẩu + nút Hiện/Ẩn */}
                        <div style={inputWrap}>
                            <input
                                type={showPass ? "text" : "password"}
                                placeholder="Mật khẩu"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{ ...input, paddingRight: 70 }} // chừa chỗ cho nút
                                required
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                aria-label={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                onClick={() => setShowPass((s) => !s)}
                                onMouseDown={(e) => e.preventDefault()} // tránh mất focus input
                                style={toggleBtn}
                            >
                                {showPass ? "Ẩn" : "Hiện"}
                            </button>
                        </div>

                        {error && (
                            <div style={{ color: "#fecaca", background: "rgba(239,68,68,0.15)", padding: 10, borderRadius: 8 }}>
                                {error}
                            </div>
                        )}

                        <button type="submit" style={btn} disabled={submitting}>
                            {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
                        <div style={{ height: 1, background: "rgba(255,255,255,0.15)", flex: 1 }} />
                        <span style={{ ...dim, fontSize: 13 }}>hoặc</span>
                        <div style={{ height: 1, background: "rgba(255,255,255,0.15)", flex: 1 }} />
                    </div>

                    {/* Google Login */}
                    <div style={{ display: "grid", justifyItems: "center" }}>
                        <GoogleLoginButton
                            onLoginSuccess={({ token, user }) => {
                                login(token, user);
                                redirectByRoleId(user.roleId);
                            }}
                        />
                    </div>

                    <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                        <Link to="/forgot-password" style={{ color: "#93c5fd", textDecoration: "underline" }}>
                            Quên mật khẩu?
                        </Link>
                        <span style={dim}>
              Chưa có tài khoản?{" "}
                            <Link to="/register" style={{ color: "#a3e635", textDecoration: "underline" }}>
                Đăng ký
              </Link>
            </span>
                    </div>
                </div>
            </div>
        </>
    );
}
