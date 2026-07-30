import type { User } from "@/types";
export const getSession = (): User | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("Mingtian Laoshi-session");
  return raw ? (JSON.parse(raw) as User) : null;
};
export const setSession = (user: User): void => {
  localStorage.setItem("Mingtian Laoshi-session", JSON.stringify(user));
  window.dispatchEvent(
    new CustomEvent("Mingtian Laoshi-session-updated", { detail: user }),
  );
};
export const clearSession = (): void =>
  localStorage.removeItem("Mingtian Laoshi-session");
