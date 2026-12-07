import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [claims, setClaims] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshClaims = useCallback(async () => {
    const { data, error } = await supabase.auth.getClaims();
    if (error) {
      setClaims(null);
      return null;
    }
    const verifiedClaims = data?.claims ?? null;
    setClaims(verifiedClaims);
    return verifiedClaims;
  }, []);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const { data, error } = await supabase.auth.getClaims();
      if (!active) return;
      setClaims(error ? null : (data?.claims ?? null));
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setClaims(null);
        setLoading(false);
        return;
      }
      // Defer the verification until after the auth callback completes.
      queueMicrotask(() => {
        if (active) checkAuth();
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({
    claims,
    userId: claims?.sub ?? null,
    email: claims?.email ?? null,
    loading,
    refreshClaims,
    signOut: () => supabase.auth.signOut(),
  }), [claims, loading, refreshClaims]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}