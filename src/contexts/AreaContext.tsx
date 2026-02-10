import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { storage } from '../utils/storage';

export type Area = {
  id: string;
  name: string;
  gatewayId: string;
};

type AreaContextType = {
  areas: Area[];
  addArea: (name: string, gatewayId: string) => Promise<void>;
  removeArea: (id: string) => Promise<void>;
  setAreasData: (list: Area[]) => Promise<void>;
  getAreasByGatewayId: (gatewayId: string) => Area[];
};

const AREAS_STORAGE_KEY = 'domotics_areas';

const AreaContext = createContext<AreaContextType | undefined>(undefined);

export const AreaProvider = ({ children }: { children: ReactNode }) => {
  const [areas, setAreas] = useState<Area[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.getItem(AREAS_STORAGE_KEY);
        if (raw) {
          const list = JSON.parse(raw) as Area[];
          setAreas(Array.isArray(list) ? list : []);
        }
      } catch (_) {}
    })();
  }, []);

  const persistAreas = useCallback(async (list: Area[]) => {
    setAreas(list);
    await storage.setItem(AREAS_STORAGE_KEY, JSON.stringify(list));
  }, []);

  const addArea = useCallback(
    async (name: string, gatewayId: string) => {
      const id = `area_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const newArea: Area = { id, name: name.trim(), gatewayId };
      await persistAreas([...areas, newArea]);
    },
    [areas, persistAreas]
  );

  const removeArea = useCallback(
    async (id: string) => {
      await persistAreas(areas.filter((a) => a.id !== id));
    },
    [areas, persistAreas]
  );

  const getAreasByGatewayId = useCallback(
    (gatewayId: string) => areas.filter((a) => a.gatewayId === gatewayId),
    [areas]
  );

  const setAreasData = useCallback(
    async (list: Area[]) => {
      await persistAreas(list);
    },
    [persistAreas]
  );

  const value: AreaContextType = {
    areas,
    addArea,
    removeArea,
    setAreasData,
    getAreasByGatewayId,
  };

  return <AreaContext.Provider value={value}>{children}</AreaContext.Provider>;
};

export const useAreas = (): AreaContextType => {
  const ctx = useContext(AreaContext);
  if (ctx === undefined) throw new Error('useAreas must be used within AreaProvider');
  return ctx;
};
