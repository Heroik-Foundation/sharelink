const VISITOR_STORAGE_KEY = "hiroek_visitor_id";

/**
 * Generates a SHA-256 hashed visitorId from unique browser/device attributes
 * and caches it in sessionStorage.
 */
export async function getEncryptedVisitorId(): Promise<string> {
    if (typeof window === "undefined") return "";

    const cached = sessionStorage.getItem(VISITOR_STORAGE_KEY);
    if (cached) return cached;

    const fingerprint = [
        navigator.userAgent,
        navigator.language,
        `${screen.width}x${screen.height}x${screen.colorDepth}`,
        Intl.DateTimeFormat().resolvedOptions().timeZone,
        String(navigator.hardwareConcurrency ?? ""),
        String(navigator.platform ?? ""),
    ].join("|");

    let hashed = "";
    if (window.crypto?.subtle) {
        const encoded = new TextEncoder().encode(fingerprint);
        const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoded);
        hashed = Array.from(new Uint8Array(hashBuffer))
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
    } else {
        hashed = btoa(fingerprint).replace(/[^a-zA-Z0-9]/g, "");
    }

    sessionStorage.setItem(VISITOR_STORAGE_KEY, hashed);
    return hashed;
}
