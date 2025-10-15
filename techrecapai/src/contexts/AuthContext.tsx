import React from "react";
import type { AuthUser } from '../types';

const AuthContext = React.createContext<{
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}>({
  user: null,
  token: null,
  login: async () => {},
  register: async () => {},
  logout: () => {}
});

export default AuthContext;
