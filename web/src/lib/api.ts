const API_BASE = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("lorvyn_access");
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, { ...options, headers });
  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((payload as {detail?:string})?.detail || "The request could not be completed.");
  return payload as T;
}
export function isAuthenticated() { return Boolean(localStorage.getItem("lorvyn_access")); }
export async function enterDemo() {
  const result = await api<{access:string;refresh:string;user:{name:string}}>("/demo/login/", {method:"POST",body:JSON.stringify({})});
  localStorage.setItem("lorvyn_access",result.access);
  localStorage.setItem("lorvyn_refresh",result.refresh);
  localStorage.setItem("lorvyn_user",JSON.stringify(result.user));
  return result;
}
export async function registerAccount(payload:{name:string;workspace:string;email:string;password:string}) {
  const result = await api<{access:string;refresh:string;user:{name:string};workspace:{name:string}}>("/auth/register/",{method:"POST",body:JSON.stringify(payload)});
  localStorage.setItem("lorvyn_access",result.access);
  localStorage.setItem("lorvyn_refresh",result.refresh);
  localStorage.setItem("lorvyn_user",JSON.stringify(result.user));
  return result;
}
