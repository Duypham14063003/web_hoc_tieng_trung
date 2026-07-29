import type { User } from "@/types";
export const getSession = (): User | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("chinesepro-session");
  return raw ? (JSON.parse(raw) as User) : null;
};
export const setSession = (user: User): void =>
  localStorage.setItem("chinesepro-session", JSON.stringify(user));
export const clearSession = (): void =>
  localStorage.removeItem("chinesepro-session");
