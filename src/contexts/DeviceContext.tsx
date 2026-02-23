import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { storage } from '../utils/storage';

export type Device = {
  id: string;
  name: string;
  areaId: string;
  deviceTypeId: string;
  deviceId?: string;
  factory?: string;
  isOn?: boolean;
};

type DeviceContextType = {
  devices: Device[];
  addDevice: (params: {
    name: string;
    areaId: string;
    deviceTypeId: string;
    deviceId?: string;
    factory?: string;
  }) => Promise<void>;
  updateDevice: (
    id: string,
    updates: {
      name?: string;
      deviceId?: string;
      factory?: string;
    }
  ) => Promise<void>;
  removeDevice: (id: string) => Promise<void>;
  setDevicePower: (id: string, isOn: boolean) => Promise<void>;
  setDevicesData: (list: Device[]) => Promise<void>;
  getDevicesByAreaId: (areaId: string) => Device[];
};

const DEVICES_STORAGE_KEY = 'domotics_devices';

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export const DeviceProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.getItem(DEVICES_STORAGE_KEY);
        if (raw) {
          const list = JSON.parse(raw) as Device[];
          const normalized = (Array.isArray(list) ? list : []).map((d) => ({
            ...d,
            deviceTypeId: d.deviceTypeId ?? 'switch',
            deviceId: typeof d.deviceId === 'string' ? d.deviceId : undefined,
            factory: typeof d.factory === 'string' ? d.factory : undefined,
            isOn: typeof d.isOn === 'boolean' ? d.isOn : false,
          }));
          setDevices(normalized);
        }
      } catch (_) {}
    })();
  }, []);

  const persistDevices = useCallback(async (list: Device[]) => {
    setDevices(list);
    await storage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(list));
  }, []);

  const addDevice = useCallback(
    async (params: {
      name: string;
      areaId: string;
      deviceTypeId: string;
      deviceId?: string;
      factory?: string;
    }) => {
      const { name, areaId, deviceTypeId, deviceId, factory } = params;
      const id = `device_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const newDevice: Device = {
        id,
        name: name.trim(),
        areaId,
        deviceTypeId,
        deviceId: deviceId?.trim() ? deviceId.trim() : undefined,
        factory: factory?.trim() ? factory.trim() : undefined,
        isOn: false,
      };
      await persistDevices([...devices, newDevice]);
    },
    [devices, persistDevices]
  );

  const updateDevice = useCallback(
    async (
      id: string,
      updates: {
        name?: string;
        deviceId?: string;
        factory?: string;
      }
    ) => {
      await persistDevices(
        devices.map((d) => {
          if (d.id !== id) return d;
          const nextName =
            typeof updates.name === 'string' ? updates.name.trim() : d.name;
          return {
            ...d,
            name: nextName || d.name,
            deviceId:
              typeof updates.deviceId === 'string'
                ? updates.deviceId.trim() || undefined
                : d.deviceId,
            factory:
              typeof updates.factory === 'string'
                ? updates.factory.trim() || undefined
                : d.factory,
          };
        })
      );
    },
    [devices, persistDevices]
  );

  const removeDevice = useCallback(
    async (id: string) => {
      await persistDevices(devices.filter((d) => d.id !== id));
    },
    [devices, persistDevices]
  );

  const getDevicesByAreaId = useCallback(
    (areaId: string) => devices.filter((d) => d.areaId === areaId),
    [devices]
  );

  const setDevicePower = useCallback(
    async (id: string, isOn: boolean) => {
      await persistDevices(
        devices.map((d) => (d.id === id ? { ...d, isOn } : d))
      );
    },
    [devices, persistDevices]
  );

  const setDevicesData = useCallback(
    async (list: Device[]) => {
      await persistDevices(list);
    },
    [persistDevices]
  );

  const value: DeviceContextType = {
    devices,
    addDevice,
    updateDevice,
    removeDevice,
    setDevicePower,
    setDevicesData,
    getDevicesByAreaId,
  };

  return <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>;
};

export const useDevices = (): DeviceContextType => {
  const ctx = useContext(DeviceContext);
  if (ctx === undefined) throw new Error('useDevices must be used within DeviceProvider');
  return ctx;
};
