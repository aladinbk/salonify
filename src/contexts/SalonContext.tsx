import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSalonBySlug } from '../services/salonService';

interface SalonContextType {
  salon: any | null;
  loading: boolean;
}

const SalonContext = createContext<SalonContextType>({ salon: null, loading: true });

export const SalonProvider: React.FC<{ slug: string; children: React.ReactNode }> = ({ slug, children }) => {
  const [salon, setSalon] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSalon() {
      const data = await getSalonBySlug(slug);
      setSalon(data);
      setLoading(false);
    }
    fetchSalon();
  }, [slug]);

  return (
    <SalonContext.Provider value={{ salon, loading }}>
      {children}
    </SalonContext.Provider>
  );
};

export const useSalon = () => useContext(SalonContext);
