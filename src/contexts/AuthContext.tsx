import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  salonId: string | null;
  salonSlug: string | null;
  refreshSalonId: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, salonId: null, salonSlug: null, refreshSalonId: async () => {} });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>(null);
  const [salonSlug, setSalonSlug] = useState<string | null>(null);

  const fetchSalonData = async (uid: string) => {
    try {
      const q = query(collection(db, 'salons'), where('ownerId', '==', uid));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        setSalonId(doc.id);
        setSalonSlug(doc.data().slug);
      } else {
        setSalonId(null);
        setSalonSlug(null);
      }
    } catch (error) {
      console.error("Error fetching salon data:", error);
      setSalonId(null);
      setSalonSlug(null);
    }
  };

  const refreshSalonId = async () => {
    if (user) {
      await fetchSalonData(user.uid);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        try {
          await fetchSalonData(user.uid);
        } catch (error) {
          console.error("Auth state change error:", error);
        }
      } else {
        setSalonId(null);
        setSalonSlug(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, salonId, salonSlug, refreshSalonId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
