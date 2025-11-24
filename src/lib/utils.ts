import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function useMaskAddress(address: string, start = 2, end = 3) {
  if (!address) return "";

  const first = address.slice(0, start);
  const last = address.slice(-end);

  return `${first}****${last}`;
}
