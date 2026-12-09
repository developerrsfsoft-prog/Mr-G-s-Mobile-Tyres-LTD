import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { BusinessSettings, LocationItem, SeoSettings, ServiceItem } from '../types';

interface SiteContextValue {
  settings: BusinessSettings | null;
  seo: SeoSettings | null;
  services: ServiceItem[];
  locations: LocationItem[];
  loading: boolean;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: null,
  seo: null,
  services: [],
  locations: [],
  loading: true,
  refreshSite: async () => {},
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [seo, setSeo] = useState<SeoSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const [settingsRes, seoRes, servicesRes, locationsRes] = await Promise.all([
        api.getSettings(),
        api.getSeo(),
        api.getServices(false),
        api.getLocations(false),
      ]);
      setSettings(settingsRes.settings);
      setSeo(seoRes.seo);
      setServices(servicesRes.services);
      setLocations(locationsRes.locations);
    } catch (err) {
      console.error('Failed to load site bootstrap data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ settings, seo, services, locations, loading, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
