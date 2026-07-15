import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  useCallback,
} from "react";
import { api, setAuth, clearAuth, getUsername, getUserRole } from "../api/client";

interface AuthState {
  username: string | null;
  role: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    username: getUsername(),
    role: getUserRole(),
    loading: false,
  });

  const login = useCallback(async (uname: string, password: string) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await api.login({ username: uname, password });
      const data = res as Record<string, unknown>;
      const token =
        (data.token as string) ||
        (data.jwt as string) ||
        (data.accessToken as string) ||
        "";
      const role =
        (data.role as string) ||
        (data.userRole as string) ||
        (data.authority as string) ||
        "USER";
      const usernameOut = (data.username as string) || uname;
      if (!token) throw new Error("No token received from server");
      setAuth(token, usernameOut, role);
      setState({ username: usernameOut, role, loading: false });
    } catch (e) {
      setState((s) => ({ ...s, loading: false }));
      throw e;
    }
  }, []);

  const register = useCallback(
    async (uname: string, email: string, password: string) => {
      setState((s) => ({ ...s, loading: true }));
      try {
        await api.register({ username: uname, email, password });
        setState((s) => ({ ...s, loading: false }));
      } catch (e) {
        setState((s) => ({ ...s, loading: false }));
        throw e;
      }
    },
    []
  );

  const logout = useCallback(() => {
    clearAuth();
    setState({ username: null, role: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
