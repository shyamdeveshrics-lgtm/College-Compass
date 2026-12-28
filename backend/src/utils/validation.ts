export function cleanString(value: unknown, maxLength = 255): string | null {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    return trimmed.slice(0, maxLength);
}

export function isValidUsername(username: string): boolean {
    return /^[a-zA-Z0-9._-]{3,40}$/.test(username);
}

export function isValidPassword(password: string): boolean {
    return password.length >= 6 && password.length <= 128;
}

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
}

export function generateReferenceCode(prefix: string): string {
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    return `${prefix}-${year}-${random}`;
}

export function parseOptionalInt(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    if (!Number.isInteger(parsed)) return null;
    return parsed;
}

export function parseOptionalDate(value: unknown): Date | null {
    if (typeof value !== "string" || !value.trim()) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date;
}

export function parseStringArray(value: unknown): string[] {
    if (Array.isArray(value)) {
        return value
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter(Boolean)
            .slice(0, 20);
    }
    if (typeof value === "string") {
        return value
            .split(/\r?\n|,/)
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 20);
    }
    return [];
}

export const INQUIRY_STATUSES = [
    "PENDING",
    "UNDER_REVIEW",
    "COUNSELOR_ASSIGNED",
    "WAITING_LIST",
    "JOINED",
    "CLOSED"
] as const;

export const COUNSELING_TYPES = [
    "PHONE",
    "VIDEO",
    "IN_PERSON"
] as const;

export const COUNSELING_STATUSES = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED"
] as const;
