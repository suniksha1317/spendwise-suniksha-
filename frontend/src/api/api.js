
const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000";

// Authentication callbacks
let refreshHandler = null;
let logoutHandler = null;

// Prevent multiple simultaneous refresh requests
let refreshing = null;

export function setAuthHandlers(refresh, logout) {
    refreshHandler = refresh;
    logoutHandler = logout;
}

export async function apiRequest(
    endpoint,
    {
        method = "GET",
        body,
        token,
        headers = {},
        retry = true
    } = {}
) {
    const accessToken =
        token || sessionStorage.getItem("access_token");

    const requestHeaders = { ...headers };

    if (body !== undefined) {
        requestHeaders["Content-Type"] = "application/json";
    }

    if (accessToken) {
        requestHeaders["Authorization"] =
            `Bearer ${accessToken}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            method,
            headers: requestHeaders,
            body: body !== undefined
                ? JSON.stringify(body)
                : undefined
        }
    );

    // Handle expired access token
    if (
        response.status === 401 &&
        retry &&
        endpoint !== "/auth/refresh" &&
        endpoint !== "/auth/login"
    ) {
        if (!refreshHandler) {
            throw new Error(
                "Authentication refresh is unavailable"
            );
        }

        try {
            if (!refreshing) {
                refreshing = refreshHandler().finally(() => {
                    refreshing = null;
                });
            }

            const newAccessToken = await refreshing;

            // Retry original request only once
            return apiRequest(endpoint, {
                method,
                body,
                headers,
                token: newAccessToken,
                retry: false
            });

        } catch (error) {
            if (logoutHandler) {
                logoutHandler();
            }

            throw error;
        }
    }

    // Handle empty response
    if (response.status === 204) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") || "";

    const data = contentType.includes("application/json")
        ? await response.json()
        : null;

    if (!response.ok) {
        throw new Error(
            data?.detail || "Something went wrong"
        );
    }

    return data;
}
