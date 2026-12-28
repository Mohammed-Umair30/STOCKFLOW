
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000/api/v1";


let accessToken: string | null = null;

let refreshPromise: Promise<string | null> | null = null;


// Token synchronization listeners
type TokenRefreshListener = (
  token: string | null
) => void;


const refreshListeners =
  new Set<TokenRefreshListener>();


export function setAccessToken(
  token: string | null
) {
  accessToken = token;
}


export function getAccessToken() {
  return accessToken;
}


export function subscribeToTokenRefresh(
  listener: TokenRefreshListener
) {
  refreshListeners.add(listener);

  return () => {
    refreshListeners.delete(listener);
  };
}


function notifyTokenRefresh(
  token: string | null
) {
  refreshListeners.forEach(
    (listener) => listener(token)
  );
}


// Refresh access token using HttpOnly cookie
async function refreshAccessToken(): Promise<string | null> {

  if (!refreshPromise) {

    refreshPromise = (async () => {

      try {

        const response = await fetch(
          `${API_BASE_URL}/auth/refresh`,
          {
            method: "POST",
            credentials: "include",
          }
        );


        if (!response.ok) {

          accessToken = null;

          notifyTokenRefresh(null);

          return null;
        }


        const data = await response.json();

        accessToken = data.access_token;

        notifyTokenRefresh(accessToken);

        return accessToken;

      } catch {

        accessToken = null;

        notifyTokenRefresh(null);

        return null;

      } finally {

        refreshPromise = null;

      }

    })();

  }

  return refreshPromise;
}


// Centralized API request
interface ApiRequestOptions extends RequestInit {
  retry?: boolean;
}


export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {

  const {
    retry = true,
    ...requestOptions
  } = options;


  const headers = new Headers(
    requestOptions.headers
  );


  if (
    requestOptions.body &&
    !headers.has("Content-Type")
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }


  if (accessToken) {

    headers.set(
      "Authorization",
      `Bearer ${accessToken}`
    );

  }


  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...requestOptions,
      headers,
      credentials: "include",
    }
  );


  // Refresh and retry after unauthorized response
  // Never retry login or refresh endpoints

  if (
    response.status === 401 &&
    retry &&
    endpoint !== "/auth/refresh" &&
    endpoint !== "/auth/login"
  ) {

    const newToken = await refreshAccessToken();


    if (newToken) {

      return apiRequest<T>(
        endpoint,
        {
          ...options,
          retry: false,
        }
      );

    }

  }


  const data = await response.json().catch(
    () => null
  );


  if (!response.ok) {

    const detail = data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : "Something went wrong. Please try again."
    );

  }


  return data as T;
}
