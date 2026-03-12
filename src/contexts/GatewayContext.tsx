import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { storage } from '../utils/storage';

export type Gateway = {
  id: string;
  name: string;
  gatewayId: string;
  password: string;
};

type GatewayContextType = {
  gateways: Gateway[];
  selectedGatewayId: string | null;
  addGateway: (gateway: Omit<Gateway, 'id'>) => Promise<void>;
  removeGateway: (id: string) => Promise<void>;
  setSelectedGatewayId: (id: string | null) => Promise<void>;
  setGatewaysData: (list: Gateway[], selectedId?: string | null) => Promise<void>;
  selectedGateway: Gateway | null;
};

const GATEWAYS_STORAGE_KEY = 'domotics_gateways';
const SELECTED_GATEWAY_KEY = 'domotics_selected_gateway_id';

const GatewayContext = createContext<GatewayContextType | undefined>(undefined);

export const GatewayProvider = ({ children }: { children: ReactNode }) => {
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [selectedGatewayId, setSelectedGatewayIdState] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.getItem(GATEWAYS_STORAGE_KEY);
        const selected = await storage.getItem(SELECTED_GATEWAY_KEY);
        let list: Gateway[] = [];
        if (raw) {
          list = JSON.parse(raw) as Gateway[];
          setGateways(Array.isArray(list) ? list : []);
        }
        if (selected) {
          setSelectedGatewayIdState(selected);
        } else if (list.length === 1) {
          setSelectedGatewayIdState(list[0].id);
          await storage.setItem(SELECTED_GATEWAY_KEY, list[0].id);
        }
      } catch (_) {
        // ignore parse errors
      }
    })();
  }, []);

  const persistGateways = useCallback(async (list: Gateway[]) => {
    setGateways(list);
    await storage.setItem(GATEWAYS_STORAGE_KEY, JSON.stringify(list));
  }, []);

  const addGateway = useCallback(
    async (gateway: Omit<Gateway, 'id'>) => {
      const id = `gw_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const newGateway: Gateway = { ...gateway, id };
      const next = [...gateways, newGateway];
      await persistGateways(next);
      setSelectedGatewayIdState(id);
      await storage.setItem(SELECTED_GATEWAY_KEY, id);
    },
    [gateways, persistGateways]
  );

  const removeGateway = useCallback(
    async (id: string) => {
      const next = gateways.filter((g) => g.id !== id);
      await persistGateways(next);
      if (selectedGatewayId === id) {
        const newSelected = next.length ? next[0].id : null;
        setSelectedGatewayIdState(newSelected);
        await storage.setItem(SELECTED_GATEWAY_KEY, newSelected ?? '');
      }
    },
    [gateways, selectedGatewayId, persistGateways]
  );

  const setSelectedGatewayId = useCallback(async (id: string | null) => {
    setSelectedGatewayIdState(id);
    await storage.setItem(SELECTED_GATEWAY_KEY, id ?? '');
  }, []);

  const setGatewaysData = useCallback(
    async (list: Gateway[], selectedId?: string | null) => {
      await persistGateways(list);
      const resolvedSelectedId =
        selectedId === undefined
          ? list.length > 0
            ? list[0].id
            : null
          : selectedId;
      setSelectedGatewayIdState(resolvedSelectedId);
      await storage.setItem(SELECTED_GATEWAY_KEY, resolvedSelectedId ?? '');
    },
    [persistGateways]
  );

  const selectedGateway = selectedGatewayId
    ? gateways.find((g) => g.id === selectedGatewayId) ?? null
    : null;

  const value: GatewayContextType = {
    gateways,
    selectedGatewayId,
    addGateway,
    removeGateway,
    setSelectedGatewayId,
    setGatewaysData,
    selectedGateway,
  };

  return <GatewayContext.Provider value={value}>{children}</GatewayContext.Provider>;
};

export const useGateways = (): GatewayContextType => {
  const ctx = useContext(GatewayContext);
  if (ctx === undefined) throw new Error('useGateways must be used within GatewayProvider');
  return ctx;
};
