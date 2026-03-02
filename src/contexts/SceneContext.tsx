import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { storage } from '../utils/storage';

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type SceneDeviceAction = {
  power: boolean;
};

export type SceneSchedule = {
  days: Weekday[];
  time: string; // "HH:MM" 24h
};

export type Scene = {
  id: string;
  name: string;
  gatewayId: string;
  deviceIds: string[];
  actions: Record<string, SceneDeviceAction>;
  schedule?: SceneSchedule;
};

type SceneContextType = {
  scenes: Scene[];
  addScene: (params: Omit<Scene, 'id'>) => Promise<string>;
  updateScene: (id: string, updates: Partial<Omit<Scene, 'id'>>) => Promise<void>;
  removeScene: (id: string) => Promise<void>;
  getScenesByGatewayId: (gatewayId: string) => Scene[];
  getSceneById: (id: string) => Scene | undefined;
};

const SCENES_STORAGE_KEY = 'domotics_scenes';

const SceneContext = createContext<SceneContextType | undefined>(undefined);

export const SceneProvider = ({ children }: { children: ReactNode }) => {
  const [scenes, setScenes] = useState<Scene[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.getItem(SCENES_STORAGE_KEY);
        if (!raw) return;
        const list = JSON.parse(raw) as Scene[];
        setScenes(Array.isArray(list) ? list : []);
      } catch (_) {
        // ignore parse errors
      }
    })();
  }, []);

  const persistScenes = useCallback(async (list: Scene[]) => {
    setScenes(list);
    await storage.setItem(SCENES_STORAGE_KEY, JSON.stringify(list));
  }, []);

  const addScene = useCallback(
    async (params: Omit<Scene, 'id'>) => {
      const id = `scene_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const newScene: Scene = {
        id,
        name: params.name.trim(),
        gatewayId: params.gatewayId,
        deviceIds: Array.from(new Set(params.deviceIds)),
        actions: params.actions ?? {},
        schedule: params.schedule,
      };
      await persistScenes([...scenes, newScene]);
      return id;
    },
    [persistScenes, scenes]
  );

  const updateScene = useCallback(
    async (id: string, updates: Partial<Omit<Scene, 'id'>>) => {
      await persistScenes(
        scenes.map((s) => {
          if (s.id !== id) return s;
          return {
            ...s,
            ...updates,
            name: typeof updates.name === 'string' ? updates.name.trim() || s.name : s.name,
            deviceIds: updates.deviceIds ? Array.from(new Set(updates.deviceIds)) : s.deviceIds,
            actions: updates.actions ?? s.actions,
          };
        })
      );
    },
    [persistScenes, scenes]
  );

  const removeScene = useCallback(
    async (id: string) => {
      await persistScenes(scenes.filter((s) => s.id !== id));
    },
    [persistScenes, scenes]
  );

  const getScenesByGatewayId = useCallback(
    (gatewayId: string) => scenes.filter((s) => s.gatewayId === gatewayId),
    [scenes]
  );

  const getSceneById = useCallback((id: string) => scenes.find((s) => s.id === id), [scenes]);

  const value: SceneContextType = useMemo(
    () => ({
      scenes,
      addScene,
      updateScene,
      removeScene,
      getScenesByGatewayId,
      getSceneById,
    }),
    [addScene, getSceneById, getScenesByGatewayId, removeScene, scenes, updateScene]
  );

  return <SceneContext.Provider value={value}>{children}</SceneContext.Provider>;
};

export const useScenes = (): SceneContextType => {
  const ctx = useContext(SceneContext);
  if (ctx === undefined) throw new Error('useScenes must be used within SceneProvider');
  return ctx;
};

