const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export function getApiUrl(): string {
    if (configuredApiUrl) return configuredApiUrl;
    if (typeof window !== "undefined") {
        return window.location.protocol + "//" + window.location.hostname + ":8080";
    }
    return "http://localhost:8080";
}
