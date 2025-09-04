import React, { createContext, useContext, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import * as api from '../services/api';

const SessionCtx = createContext(null);

export function SessionProvider({ children }) {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);

  const login = async ({ nome_completo, apelido }) => {
    try {
      const res = await api.post('/session', { nome_completo, apelido });
      setToken(res.token);
      setUserId(res.userId);
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao autenticar');
    }
  };

  const logout = () => {
    setToken(null);
    setUserId(null);
  };

  const value = useMemo(() => ({ token, userId, login, logout }), [token, userId]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
