import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { onUnauthorized, postCadastro, postLogin, setAuthToken } from '@/services/backendApi';
import type { AuthContextType, User } from '@/types';

const TOKEN_KEY = '@medlocaliza:token';
const USER_KEY = '@medlocaliza:user';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const saveSession = useCallback(async (newToken: string, usuario: User) => {
    await AsyncStorage.multiSet([
      [TOKEN_KEY, newToken],
      [USER_KEY, JSON.stringify(usuario)],
    ]);
    setAuthToken(newToken);
    setToken(newToken);
    setUser(usuario);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setAuthToken(null);
    setUser(null);
    setToken(null);
  }, []);

  // Restaura a sessão salva ao abrir o app
  useEffect(() => {
    (async () => {
      try {
        const [[, storedToken], [, storedUser]] = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY]);

        if (storedToken && storedUser) {
          setAuthToken(storedToken);
          setToken(storedToken);
          setUser(JSON.parse(storedUser) as User);
        }
      } catch {
        // Sessão corrompida: segue deslogado
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Se a API responder 401 (token expirado), encerra a sessão e volta para o login
  useEffect(() => onUnauthorized(() => void signOut()), [signOut]);

  const signIn = useCallback<AuthContextType['signIn']>(
    async (email, password) => {
      const { token: newToken, usuario } = await postLogin(email, password);
      await saveSession(newToken, usuario);
    },
    [saveSession],
  );

  const signUp = useCallback<AuthContextType['signUp']>(
    async (nome, email, password) => {
      const { token: newToken, usuario } = await postCadastro(nome, email, password);
      await saveSession(newToken, usuario);
    },
    [saveSession],
  );

  const value = useMemo<AuthContextType>(
    () => ({ user, token, isLoading, signIn, signUp, signOut }),
    [user, token, isLoading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
