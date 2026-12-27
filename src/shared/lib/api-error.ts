import type { AxiosError } from "axios";

interface ApiErrorBody {
  detail?: string;
  title?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

/**
 * Extracts a human-readable Turkish message from any thrown API error.
 * Falls back to a generic message so pages never render raw Error stacks.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ApiErrorBody> | null;

  if (!axiosError || !axiosError.isAxiosError) {
    return error instanceof Error && error.message ? fallback : fallback;
  }

  const body = axiosError.response?.data;
  const status = axiosError.response?.status;

  if (body) {
    const direct = body.detail ?? body.title ?? body.message;
    if (direct) return direct;

    if (body.errors) {
      const first = Object.values(body.errors)[0];
      if (first && first.length > 0) return first[0];
    }
  }

  if (status === 401) return "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.";
  if (status === 403) return "Bu işlem için yetkiniz bulunmuyor.";
  if (status === 404) return "İstenen kayıt bulunamadı.";
  if (status === 400) return "Gönderilen bilgiler geçerli değil. Lütfen kontrol edin.";
  if (status !== undefined && status >= 500) {
    return "Sunucuya ulaşılamadı. Lütfen birkaç dakika sonra tekrar deneyin.";
  }
  if (axiosError.code === "ERR_NETWORK") {
    return "Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.";
  }

  return fallback;
}
