import React, { createContext, useContext, useMemo, useState } from "react";
import type { UserResponse } from "../api/auth";

type AuthContextType = {
    user: UserResponse | null;
    token: string | null;
    login: (token: string, user: UserResponse) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const [user, setUser] = useState<UserResponse | null>(null);
    const [token, setToken] = useState<string | null>(null);

    const login = (t: string, u: UserResponse) => {
        setToken(t);
        setUser(u);
        // có thể lưu vào localStorage nếu muốn:
        // localStorage.setItem("token", t);
        // localStorage.setItem("user", JSON.stringify(u));
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        // localStorage.removeItem("token");
        // localStorage.removeItem("user");
    };

    const value = useMemo<AuthContextType>(() => ({ user, token, login, logout }), [user, token]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
};
