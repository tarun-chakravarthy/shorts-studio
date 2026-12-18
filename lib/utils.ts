import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const fmt = (n: number) => n.toLocaleString("en-AU");
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
