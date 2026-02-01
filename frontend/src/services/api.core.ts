import axios, { AxiosError, AxiosInstance } from "axios";
import { config } from "../config/env";

/**
 * API Core
 * Low-level HTTP client setup, error handling, and SSE
 */
class ApiCore {
  public client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${config.apiUrl}/api`,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => Promise.reject(error),
    );
  }

  /**
   * Transform error to user-friendly message
   */
  transformError(error: unknown, defaultMessage: string): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<TC_ErrorResponse>;

      if (axiosError.response?.data?.error) {
        return new Error(axiosError.response.data.error);
      }

      if (axiosError.code === "ECONNABORTED" || axiosError.code === "ETIMEDOUT") {
        return new Error("La requête a expiré. Veuillez réessayer.");
      }

      if (axiosError.code === "ERR_NETWORK") {
        return new Error(
          `Impossible de contacter le serveur (${config.apiUrl}). Assurez-vous que le backend est démarré.`,
        );
      }

      if (axiosError.response?.status === 404) {
        return new Error("Ressource introuvable.");
      }

      if (axiosError.response?.status === 500) {
        return new Error("Erreur serveur. Veuillez réessayer plus tard.");
      }
    }

    return new Error(defaultMessage);
  }

  /**
   * Connect to SSE stream
   */
  connectToSSE(endpoint: string, onMessage: (data: any) => void, onError?: () => void): EventSource {
    const eventSource = new EventSource(`${config.apiUrl}/api${endpoint}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch {
        // Silently handle parse errors
      }
    };

    eventSource.onerror = () => {
      if (onError) onError();
    };

    return eventSource;
  }
}

export const apiCore = new ApiCore();
