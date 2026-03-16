import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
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
  getDeviceById: (id: string) => Device | undefined;
};

const DEVICES_STORAGE_KEY = 'domotics_devices';

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export const DeviceProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const persistQueueRef = useRef<Promise<void>>(Promise.resolve());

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
    persistQueueRef.current = persistQueueRef.current.then(() =>
      storage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(list))
    );
    await persistQueueRef.current;
  }, []);

  const updateDevices = useCallback(
    async (updater: (prev: Device[]) => Device[]) => {
      let next: Device[] = [];
      setDevices((prev) => {
        next = updater(prev);
        return next;
      });
      persistQueueRef.current = persistQueueRef.current.then(() =>
        storage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(next))
      );
      await persistQueueRef.current;
    },
    []
  );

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
      await updateDevices((prev) => [...prev, newDevice]);
    },
    [updateDevices]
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
      await updateDevices((prev) =>
        prev.map((d) => {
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
    [updateDevices]
  );

  const removeDevice = useCallback(
    async (id: string) => {
      await updateDevices((prev) => prev.filter((d) => d.id !== id));
    },
    [updateDevices]
  );

  const getDevicesByAreaId = useCallback(
    (areaId: string) => devices.filter((d) => d.areaId === areaId),
    [devices]
  );

  const getDeviceById = useCallback(
    (id: string) => devices.find((d) => d.id === id),
    [devices]
  );

  const setDevicePower = useCallback(
    async (id: string, isOn: boolean) => {
      await updateDevices((prev) => prev.map((d) => (d.id === id ? { ...d, isOn } : d)));
    },
    [updateDevices]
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
    getDeviceById,
  };

  return <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>;
};

export const useDevices = (): DeviceContextType => {
  const ctx = useContext(DeviceContext);
  if (ctx === undefined) throw new Error('useDevices must be used within DeviceProvider');
  return ctx;
};
