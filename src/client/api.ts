export type PublicUser = {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  totpEnabled: boolean;
  wallet: string | null;
  soloRating: number;
  battleRating: number;
};

export type ServerAttempt = {
  questionId: string;
  landmarkId: string;
  correct: boolean;
  mode: string;
  at: number;
};

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(message: string, status: number, data: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown; form?: FormData }): Promise<T> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;
  if (init?.form) body = init.form;
  else if (init?.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(init.body);
  }
  const response = await fetch(path, { method: init?.method ?? "GET", credentials: "include", headers, body });
  const data = (await response.json()) as Record<string, unknown>;
  if (!response.ok) throw new ApiError(String(data.error ?? "Request failed"), response.status, data);
  return data as T;
}
