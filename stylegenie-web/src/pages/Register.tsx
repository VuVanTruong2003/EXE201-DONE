// src/pages/Register.tsx
import { useMemo, useState, useEffect } from "react";
import type { CSSProperties } from "react";
import { authApi } from "../api/auth";
import type { RegisterUserRequest } from "../api/auth";
import GoogleLoginButton from "../components/GoogleLoginButton";
import { useNavigate } from "react-router-dom";



const pageCss = `
html, body, #root { height: 100%; }
body.register-no-wrapper { margin: 0; padding: 0; width: 100vw; overflow-x: hidden; }
body.register-no-wrapper #root > div { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
`;

/** RULES chỉ để HIỂN THỊ (không chặn submit) */
const PASSWORD_RULES = {
    minLen: 8,
    requireLower: true,
    requireUpper: true,
    requireDigit: true,
    requireSpecial: true,
    noSpaces: true,
};

function checkPassword(pw: string) {
    const hasMinLen   = pw.length >= PASSWORD_RULES.minLen;
    const hasLower    = !PASSWORD_RULES.requireLower || /[a-z]/.test(pw);
    const hasUpper    = !PASSWORD_RULES.requireUpper || /[A-Z]/.test(pw);
    const hasDigit    = !PASSWORD_RULES.requireDigit || /\d/.test(pw);
    const hasSpecial  = !PASSWORD_RULES.requireSpecial || /[^A-Za-z0-9]/.test(pw);
    const hasNoSpaces = !PASSWORD_RULES.noSpaces || !/\s/.test(pw);
    return { hasMinLen, hasLower, hasUpper, hasDigit, hasSpecial, hasNoSpaces };



}

function getErrorMessage(e: unknown) {
    if (e instanceof Error) return e.message;
    try { return JSON.stringify(e); } catch { return String(e); }
}

export default function Register() {
    const navigate = useNavigate();
    useEffect(() => {
        document.body.classList.add("register-no-wrapper");
        return () => document.body.classList.remove("register-no-wrapper");
    }, []);

    const [form, setForm] = useState<RegisterUserRequest>({ email: "", password: "", fullName: "" });
    const [showPass, setShowPass] = useState(false);
    const [showPwRules, setShowPwRules] = useState(false);
    const [loading, setLoading] = useState(false);

    // trạng thái sau đăng ký
    const [isRegistered, setIsRegistered] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState<string>("");

    // verify state
    const [verifyCode, setVerifyCode] = useState("");
    const [verifying, setVerifying] = useState(false);
    const [verifyOk, setVerifyOk] = useState<string | null>(null);
    const [verifyErr, setVerifyErr] = useState<string | null>(null);

    // lỗi form register
    const [error, setError] = useState<string | null>(null);

    // lỗi Google (email trùng, 409 từ backend)
    const [googleError, setGoogleError] = useState<string | null>(null);

    const emailLooksValid = useMemo(() => /\S+@\S+\.\S+/.test(form.email), [form.email]);
    const pwCheck = useMemo(() => checkPassword(form.password), [form.password]);

    const onChange = <K extends keyof RegisterUserRequest>(key: K, value: RegisterUserRequest[K]) =>
        setForm((s) => ({ ...s, [key]: value }));

    const canSubmit = emailLooksValid && !!form.password && !loading;

    const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
        ev.preventDefault();
        setError(null);

        if (!emailLooksValid) { setError("Email không hợp lệ."); return; }
        if (!form.password)   { setError("Vui lòng nhập mật khẩu."); return; }

        try {
            setLoading(true);
            const data = await authApi.register({
                email: form.email.trim(),
                password: form.password,
                fullName: form.fullName?.trim() || undefined,
            });
            // chuyển sang bước xác thực
            setIsRegistered(true);
            setRegisteredEmail(data.email);
            setVerifyCode(""); setVerifyOk(null); setVerifyErr(null);
        } catch (e: unknown) {
            const msg = getErrorMessage(e) || "Đăng ký thất bại";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setVerifyOk(null);
        setVerifyErr(null);

        if (!verifyCode.trim()) {
            setVerifyErr("Vui lòng nhập mã xác thực.");
            return;
        }

        try {
            setVerifying(true);
            const email = (registeredEmail || form.email).trim();
            await authApi.verifyEmail(email, verifyCode.trim());
            setVerifyOk("✅ Xác thực email thành công! Đang chuyển sang trang đăng nhập...");
            setVerifyErr(null);

            // 👉 chuyển sang trang login sau 2 giây
            setTimeout(() => navigate("/login"), 2000);
        } catch (e: unknown) {
            setVerifyErr(getErrorMessage(e) || "Xác thực thất bại. Vui lòng thử lại.");
        } finally {
            setVerifying(false);
        }

    };

    // ===== styles
    const page: CSSProperties = {
        minHeight: "100svh",
        width: "100vw",
        display: "grid",
        placeItems: "center",
        background:
            "radial-gradient(1200px 600px at 10% 10%, rgba(99,102,241,0.15) 0%, rgba(99,102,241,0) 60%)," +
            "radial-gradient(900px 500px at 90% 30%, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0) 60%)," +
            "linear-gradient(180deg, #0b0d12 0%, #0b0d12 100%)",
        color: "#fff",
        overflowX: "hidden",
        padding: 24,
    };

    const card: CSSProperties = {
        width: "min(520px, 92vw)",
        background: "rgba(255,255,255,0.06)",
        backdropFilter: "blur(10px)",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        padding: 22,
    };

    const title: CSSProperties = { margin: "0 0 8px 0", fontSize: 28, fontWeight: 800 };
    const dim: CSSProperties = { color: "rgba(255,255,255,0.75)" };
    const formGrid: CSSProperties = { display: "grid", gap: 12, marginTop: 12 };

    const input: CSSProperties = {
        width: "100%",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid #d1d5db",
        background: "#fff",
        color: "#111",
        outline: "none",
    };

    const inputWrap: CSSProperties = { position: "relative", width: "100%" };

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

    const bannerOk: CSSProperties = {
        background: "rgba(34,197,94,0.15)",
        border: "1px solid rgba(34,197,94,0.35)",
        color: "#bbf7d0",
        padding: 10,
        borderRadius: 10,
    };
    const bannerErr: CSSProperties = {
        background: "rgba(239,68,68,0.15)",
        border: "1px solid rgba(239,68,68,0.35)",
        color: "#fecaca",
        padding: 10,
        borderRadius: 10,
    };

    const rulesBox: CSSProperties = {
        position: "absolute",
        left: 0,
        right: 0,
        top: "calc(100% + 6px)",
        background: "rgba(0,0,0,0.65)",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: 10,
        padding: "10px 12px",
        zIndex: 10,
        backdropFilter: "blur(6px)",
    };

    const ruleItem = (ok: boolean, text: string) => (
        <li key={text} style={{ display: "flex", gap: 8, alignItems: "center", color: ok ? "#86efac" : "#fecaca", fontSize: 13 }}>
            <span aria-hidden>{ok ? "✅" : "❌"}</span>
            <span>{text}</span>
        </li>
    );

    return (
        <>
            <style>{pageCss}</style>
            <div style={page}>
                <div style={card}>
                    <h2 style={title}>Đăng ký tài khoản</h2>
                    <p style={{ ...dim, marginTop: 0 }}>Tạo tài khoản mới để bắt đầu sử dụng StyleGenie</p>

                    {!isRegistered ? (
                        // ========== FORM ĐĂNG KÝ ==========
                        <form onSubmit={submit} style={formGrid}>
                            {/* Full name */}
                            <input
                                style={input}
                                placeholder="Họ tên (không bắt buộc)"
                                value={form.fullName ?? ""}
                                onChange={(e) => onChange("fullName", e.target.value)}
                                autoComplete="name"
                            />

                            <input
                                style={input}
                                placeholder="Email"
                                type="email"
                                value={form.email}
                                onChange={(e) => onChange("email", e.target.value)}
                                required
                                autoComplete="email"
                                inputMode="email"
                            />

                            {/* Password + Hiện/Ẩn + RULES */}
                            <div
                                style={inputWrap}
                                onMouseEnter={() => setShowPwRules(true)}
                                onMouseLeave={() => setShowPwRules(false)}
                            >
                                <input
                                    style={{ ...input, paddingRight: 70 }}
                                    placeholder="Mật khẩu"
                                    type={showPass ? "text" : "password"}
                                    value={form.password}
                                    onChange={(e) => onChange("password", e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    onFocus={() => setShowPwRules(true)}
                                    onBlur={() => setShowPwRules(false)}
                                    aria-describedby="pw-rules"
                                />
                                <button
                                    type="button"
                                    aria-label={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                    onClick={() => setShowPass((s) => !s)}
                                    onMouseDown={(e) => e.preventDefault()}
                                    style={toggleBtn}
                                >
                                    {showPass ? "Ẩn" : "Hiện"}
                                </button>

                                {showPwRules && (
                                    <div id="pw-rules" style={rulesBox}>
                                        <ul style={{ margin: 0, paddingLeft: 18 }}>
                                            {ruleItem(pwCheck.hasMinLen, `Ít nhất ${PASSWORD_RULES.minLen} ký tự`)}
                                            {PASSWORD_RULES.requireLower && ruleItem(pwCheck.hasLower, "Có chữ thường (a–z)")}
                                            {PASSWORD_RULES.requireUpper && ruleItem(pwCheck.hasUpper, "Có chữ hoa (A–Z)")}
                                            {PASSWORD_RULES.requireDigit && ruleItem(pwCheck.hasDigit, "Có chữ số (0–9)")}
                                            {PASSWORD_RULES.requireSpecial && ruleItem(pwCheck.hasSpecial, "Có ký tự đặc biệt")}
                                            {PASSWORD_RULES.noSpaces && ruleItem(pwCheck.hasNoSpaces, "Không chứa khoảng trắng")}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {error && <div style={bannerErr}>{error}</div>}

                            <button type="submit" disabled={!canSubmit} style={{ ...btn, opacity: !canSubmit || loading ? 0.7 : 1 }}>
                                {loading ? "Đang đăng ký..." : "Đăng ký"}
                            </button>

                            {/* Separator + Google */}
                            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
                                <div style={{ height: 1, background: "rgba(255,255,255,0.15)", flex: 1 }} />
                                <span style={{ ...dim, fontSize: 13 }}>hoặc</span>
                                <div style={{ height: 1, background: "rgba(255,255,255,0.15)", flex: 1 }} />
                            </div>

                            <div style={{ display: "grid", justifyItems: "center" }}>
                                <GoogleLoginButton
                                    onLoginSuccess={() => {
                                        setGoogleError(null);
                                    }}
                                    onError={(msg) => setGoogleError(msg)}
                                />
                                {googleError && (
                                    <div style={{ ...bannerErr, marginTop: 10, width: "100%" }}>{googleError}</div>
                                )}
                            </div>
                        </form>
                    ) : (
                        // ========== GIAI ĐOẠN XÁC THỰC EMAIL ==========
                        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                            <div style={bannerOk}>
                                <strong>Tạo tài khoản thành công!</strong>
                                <div style={{ marginTop: 6 }}>
                                    Bạn cần xác minh email để kích hoạt tài khoản: <em>{registeredEmail}</em>
                                </div>
                            </div>

                            <div style={{ ...dim, marginTop: 4 }}>
                                Chúng tôi đã gửi mã xác thực tới email của bạn. Vui lòng nhập mã bên dưới và bấm “Xác thực”.
                            </div>

                            <form onSubmit={handleVerify} style={{ display: "grid", gap: 10 }}>
                                <input
                                    style={input}
                                    placeholder="Nhập mã xác thực"
                                    value={verifyCode}
                                    onChange={(e) => setVerifyCode(e.target.value)}
                                    required
                                    inputMode="numeric"
                                />
                                {verifyErr && <div style={bannerErr}>{verifyErr}</div>}
                                {verifyOk && <div style={bannerOk}>{verifyOk}</div>}

                                <button type="submit" style={{ ...btn, opacity: verifying ? 0.7 : 1 }} disabled={verifying}>
                                    {verifying ? "Đang xác thực..." : "Xác thực"}
                                </button>

                                <button
                                    type="button"
                                    onClick={async () => {
                                        setVerifyErr(null);
                                        setVerifyOk(null);
                                        try {
                                            const email = (registeredEmail || form.email).trim();
                                            await authApi.resendOtp(email);
                                            setVerifyOk("📩 Đã gửi lại mã OTP. Vui lòng kiểm tra email.");
                                        } catch (e) {
                                            setVerifyErr(getErrorMessage(e) || "Gửi lại OTP thất bại.");
                                        }
                                    }}
                                    style={{ ...btn, background: "#10b981" }}
                                >
                                    Gửi lại mã
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
