
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  setAccessToken,
  subscribeToTokenRefresh,
} from "../services/api";


const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000/api/v1";


interface User {
  id: number;
  full_name: string;
  email: string;
  role: "admin" | "staff";
  is_active: boolean;
  created_at: string;
}


interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}


interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => Promise<void>;
}


const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );


async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      credentials: "include",

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );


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


// Prevent duplicate refresh requests
let refreshPromise: Promise<AuthResponse> | null = null;


function refreshSession(): Promise<AuthResponse> {

  if (!refreshPromise) {

    refreshPromise = apiRequest<AuthResponse>(
      "/auth/refresh",
      {
        method: "POST",
      }
    ).finally(() => {

      refreshPromise = null;

    });

  }

  return refreshPromise;
}


export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [user, setUser] =
    useState<User | null>(null);


  const [accessToken, setTokenState] =
    useState<string | null>(null);


  const [isLoading, setIsLoading] =
    useState(true);


  // Synchronize access token
  function updateAccessToken(
    token: string | null
  ) {

    setTokenState(token);

    setAccessToken(token);

  }


  // Restore session on application startup
  useEffect(() => {

    let active = true;


    async function restoreSession() {

      try {

        const data = await refreshSession();


        if (active) {

          updateAccessToken(data.access_token);

          setUser(data.user);

        }

      } catch {

        if (active) {

          updateAccessToken(null);

          setUser(null);

        }

      } finally {

        if (active) {

          setIsLoading(false);

        }

      }

    }


    restoreSession();


    return () => {

      active = false;

    };

  }, []);


  // Listen for automatic token refresh
  useEffect(() => {

    const unsubscribe =
      subscribeToTokenRefresh((token) => {

        setTokenState(token);

        if (!token) {

          setUser(null);

        }

      });


    return unsubscribe;

  }, []);


  // Login
  async function login(
    email: string,
    password: string
  ): Promise<void> {

    const data = await apiRequest<AuthResponse>(
      "/auth/login",
      {
        method: "POST",

        body: JSON.stringify({
          email,
          password,
        }),
      }
    );


    updateAccessToken(data.access_token);

    setUser(data.user);

  }


  // Signup
  async function signup(
    name: string,
    email: string,
    password: string
  ): Promise<void> {

    await apiRequest<User>(
      "/auth/register",
      {
        method: "POST",

        body: JSON.stringify({
          full_name: name,
          email,
          password,
        }),
      }
    );


    // Automatically login after registration
    await login(email, password);

  }


  // Logout
  async function logout(): Promise<void> {

    try {

      await apiRequest<{ message: string }>(
        "/auth/logout",
        {
          method: "POST",
        }
      );

    } finally {

      updateAccessToken(null);

      setUser(null);

    }

  }


  return (

    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}


export function useAuth() {

  const context = useContext(AuthContext);


  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );

  }


  return context;

}
