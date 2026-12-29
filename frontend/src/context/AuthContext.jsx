
import {
    useState,
    useEffect,
    useCallback
} from "react";

import { AuthContext } from "./AuthContext.js";

import {
    apiRequest,
    setAuthHandlers
} from "../api/api";


export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [accessToken, setAccessToken] = useState(
        () => sessionStorage.getItem("access_token")
    );

    const [refreshToken, setRefreshToken] = useState(
        () => sessionStorage.getItem("refresh_token")
    );

    const [loading, setLoading] = useState(true);


    // 1. Save tokens after login or refresh
    const saveTokens = useCallback((tokens) => {

        sessionStorage.setItem(
            "access_token",
            tokens.access_token
        );

        sessionStorage.setItem(
            "refresh_token",
            tokens.refresh_token
        );

        setAccessToken(tokens.access_token);
        setRefreshToken(tokens.refresh_token);

    }, []);


    // 2. Clear authentication
    const clearAuth = useCallback(() => {

        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("refresh_token");

        setAccessToken(null);
        setRefreshToken(null);
        setUser(null);

    }, []);


    // 3. Login
    async function login(email, password) {

        const tokens = await apiRequest("/auth/login", {
            method: "POST",
            body: {
                email,
                password
            },
            retry: false
        });

        saveTokens(tokens);

        const userData = await apiRequest("/auth/me", {
            token: tokens.access_token
        });

        setUser(userData);

        return userData;
    }


    // 4. Register
    async function register(name, email, password) {

        return apiRequest("/auth/register", {
            method: "POST",
            body: {
                name,
                email,
                password
            },
            retry: false
        });
    }


    // 5. Refresh access token
    const refreshAccessToken = useCallback(async () => {

        const currentRefreshToken =
            sessionStorage.getItem("refresh_token");

        if (!currentRefreshToken) {
            throw new Error("No refresh token available");
        }

        const tokens = await apiRequest("/auth/refresh", {
            method: "POST",
            body: {
                refresh_token: currentRefreshToken
            },
            retry: false
        });

        // Save both rotated tokens
        saveTokens(tokens);

        return tokens.access_token;

    }, [saveTokens]);


    // 6. Backend logout and local cleanup
    async function logout() {

        const currentRefreshToken =
            sessionStorage.getItem("refresh_token");

        try {

            if (currentRefreshToken) {

                await apiRequest("/auth/logout", {
                    method: "POST",
                    body: {
                        refresh_token: currentRefreshToken
                    },
                    retry: false
                });

            }

        } catch (error) {

            console.error(
                "Backend logout failed:",
                error
            );

        } finally {

            clearAuth();

        }
    }


    // 7. Connect API helper with AuthContext
    useEffect(() => {

        setAuthHandlers(
            refreshAccessToken,
            clearAuth
        );

        return () => {
            setAuthHandlers(null, null);
        };

    }, [refreshAccessToken, clearAuth]);


    // 8. Restore authentication after browser refresh
    useEffect(() => {

        async function restoreUser() {

            const savedToken =
                sessionStorage.getItem("access_token");

            if (!savedToken) {

                setLoading(false);
                return;

            }

            try {

                const userData = await apiRequest("/auth/me");

                setUser(userData);

            } catch {

                clearAuth();

            } finally {

                setLoading(false);

            }
        }

        restoreUser();

    }, [clearAuth]);


    // 9. Provide authentication values to components
    const value = {
        user,
        accessToken,
        refreshToken,
        loading,
        login,
        register,
        logout,
        clearAuth,
        refreshAccessToken
    };


    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

}
