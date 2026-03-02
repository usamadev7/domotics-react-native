import React, { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useDevices } from '../../contexts/DeviceContext';
import { Weekday, useScenes } from '../../contexts/SceneContext';

const getWeekday = (d: Date): Weekday => {
  const day = d.getDay(); // 0=Sun..6=Sat
  switch (day) {
    case 1:
      return 'mon';
    case 2:
      return 'tue';
    case 3:
      return 'wed';
    case 4:
      return 'thu';
    case 5:
      return 'fri';
    case 6:
      return 'sat';
    default:
      return 'sun';
  }
};

const pad2 = (n: number) => String(n).padStart(2, '0');

const getHHMM = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

const getYYYYMMDD = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export default function SceneScheduler() {
  const { scenes } = useScenes();
  const { setDevicePower } = useDevices();
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const lastRunKeyBySceneId = useRef<Record<string, string>>({});

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      appStateRef.current = next;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const tick = async () => {
      if (appStateRef.current !== 'active') return;
      const now = new Date();
      const weekday = getWeekday(now);
      const hhmm = getHHMM(now);
      const today = getYYYYMMDD(now);

      const due = scenes.filter(
        (s) =>
          s.schedule &&
          s.schedule.time === hhmm &&
          Array.isArray(s.schedule.days) &&
          s.schedule.days.includes(weekday)
      );

      if (due.length === 0) return;

      await Promise.all(
        due.map(async (scene) => {
          const runKey = `${today}-${hhmm}`;
          if (lastRunKeyBySceneId.current[scene.id] === runKey) return;
          lastRunKeyBySceneId.current[scene.id] = runKey;
          await Promise.all(
            scene.deviceIds.map((id) => setDevicePower(id, scene.actions[id]?.power ?? false))
          );
        })
      );
    };

    // Check every 20 seconds so we catch minute boundaries reliably.
    const interval = setInterval(() => {
      tick().catch(() => {});
    }, 20_000);

    return () => clearInterval(interval);
  }, [scenes, setDevicePower]);

  return null;
}

