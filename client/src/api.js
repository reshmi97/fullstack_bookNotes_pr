const configuredApiUrl = process.env.REACT_APP_API_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredApiUrl) {
    throw new Error("REACT_APP_API_URL must be set for production builds.");
}

const apiHost = configuredApiUrl || "http://localhost:5000";
const apiBaseUrl = /^https?:\/\//i.test(apiHost)
    ? apiHost
    : `${process.env.NODE_ENV === "development" ? "http" : "https"}://${apiHost}`;

export function apiUrl(path) {
    return `${apiBaseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
