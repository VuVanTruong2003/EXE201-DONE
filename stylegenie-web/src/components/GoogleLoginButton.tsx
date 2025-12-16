// src/components/GoogleLoginButton.tsx
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { authApi } from "../api/auth";
import type { UserResponse } from "../api/auth";

type Props = {
    onLoginSuccess?: (data: { token: string; user: UserResponse }) => void;
    onError?: (message: string) => void; // sẽ dùng để hiển thị banner ở trang cha
};

export default function GoogleLoginButton({ onLoginSuccess, onError }: Props) {
    const handleSuccess = async (credentialResponse: CredentialResponse) => {
        const idToken = credentialResponse?.credential;
        if (!idToken) {
            onError?.("Không nhận được mã xác thực từ Google.");
            return;
        }
        try {
            const res = await authApi.loginWithGoogle(idToken);
            onLoginSuccess?.({ token: res.token, user: res.user });
        } catch (err: any) {
            // apiRequest/handle() của bạn đã parse {message} từ 409/401/... -> err.message có sẵn
            onError?.(err?.message || "Đăng nhập Google thất bại");
        }
    };

    return (
        <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => onError?.("Đăng nhập Google thất bại")}
            useOneTap
        />
    );
}
