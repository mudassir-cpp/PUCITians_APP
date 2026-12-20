import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../DB/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupError, setSetupError] = useState('');

  async function loadProfile(nextSession) {
    if (!nextSession?.user) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', nextSession.user.id)
      .single();

    if (error) {
      setProfile(null);
      setSetupError(error.message);
      return;
    }

    setSetupError('');
    setProfile(data);

    if (data.role === 'Student') {
      await supabase.rpc('auto_enroll');
    }
    if (data.role === 'Teacher') {
      await supabase.rpc('link_teacher_classes');
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session: saved } }) => {
      setSession(saved);
      await loadProfile(saved);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, next) => {
      setSession(next);
      await loadProfile(next);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setSession(data.session);
    await loadProfile(data.session);
  };

  const signUp = async ({ email, password, fullName, rollNumber, role }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          roll_number: rollNumber,
          role,
        },
      },
    });
    if (error) throw error;
    setSession(data.session);
    if (data.session) await loadProfile(data.session);
    return data;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    await loadProfile(session);
  };

  return (
    <AuthContext.Provider
      value={{ session, profile, loading, setupError, signIn, signUp, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
