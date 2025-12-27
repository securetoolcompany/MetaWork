import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Safely serialize and re-parse data to convert all BigInt values to strings.
 * Use this before passing data to JSON.stringify or NextResponse.json.
 * @param {any} data - The data to sanitize
 * @returns {any} - Data with all BigInt values converted to strings
 */
export function safeJson(data) {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )
  );
}
