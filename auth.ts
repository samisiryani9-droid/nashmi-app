const TOKEN_KEY = "nashmi_admin_token";

const ADMIN_USER = "nashmi_admin";
const ADMIN_PASS = "nashmi2026";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export async function adminLogin(username: string, password: string): Promise<{ success: boolean; message?: string }> {
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    setToken("nashmi_admin_session");
    return { success: true };
  }
  return { success: false, message: "بيانات الدخول خاطئة" };
}
