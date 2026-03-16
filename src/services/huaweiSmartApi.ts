const DEFAULT_BASE_URL = 'http://webservice.cnmtech.com:8080/hwsmart_ws';

const HUAWEI_BASE_URL =
  process.env.EXPO_PUBLIC_HUAWEI_BASE_URL?.trim() || DEFAULT_BASE_URL;

type HuaweiApiResponse<T> = {
  code: number;
  msg: string;
  data: T;
};

export type HuaweiGateway = {
  gatewayName: string;
  gatewayId: string;
  gatewayPwd: string;
  gatewayIsOnline?: string;
};

export type HuaweiArea = {
  areaCode: string | number;
  areaName: string;
};

export type HuaweiDevice = {
  eleCode?: number;
  eleAreaCode: string | number;
  eleName: string;
  eleId: string;
  eleFactoryType?: number | string;
  eleType?: number;
  eleStatus?: number;
};

export type SyncedArea = {
  id: string;
  name: string;
  gatewayId: string;
};

export type SyncedDevice = {
  id: string;
  name: string;
  areaId: string;
  deviceTypeId: string;
  deviceId?: string;
  factory?: string;
  isOn?: boolean;
};

type StoredHuaweiCredentials = {
  userName: string;
  userPwd: string;
};

function buildUrl(path: string, params: Record<string, string>): string {
  const url = new URL(`${HUAWEI_BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  return url.toString();
}

async function request<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(buildUrl(path, params), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  const raw = await res.text();
  if (!res.ok) {
    throw new Error(`Huawei API ${path} failed with HTTP ${res.status}: ${raw}`);
  }

  let parsed: HuaweiApiResponse<T>;
  try {
    parsed = JSON.parse(raw) as HuaweiApiResponse<T>;
  } catch {
    throw new Error(`Huawei API ${path} returned non-JSON body: ${raw || '<empty>'}`);
  }

  // DEBUG — logs every API response so we can see raw fields in Metro terminal
  if (path === '/getDeviceList') {
    console.log(`[HuaweiAPI RAW] ${path}:`, raw.slice(0, 800));
  }

  if (parsed.code < 0) {
    throw new Error(parsed.msg || `Huawei API ${path} returned code ${parsed.code}`);
  }

  return parsed.data;
}

export async function loginHuaweiUser(params: {
  userName: string;
  userPwd: string;
  ip?: string;
  prot?: string;
}): Promise<void> {
  const { userName, userPwd, ip = '127.0.0.1', prot = '8080' } = params;
  await request<string>('/userLoginWeb', { userName, userPwd, ip, prot });
}

export async function getHuaweiGatewayList(userName: string): Promise<HuaweiGateway[]> {
  const data = await request<HuaweiGateway[]>('/getGatewayList', { userName });
  return Array.isArray(data) ? data : [];
}

export async function getHuaweiAreaList(hostId: string): Promise<HuaweiArea[]> {
  const data = await request<HuaweiArea[]>('/getAreaList', { hostId });
  return Array.isArray(data) ? data : [];
}

export async function getHuaweiDeviceList(hostId: string): Promise<HuaweiDevice[]> {
  const data = await request<HuaweiDevice[]>('/getDeviceList', { hostId });
  const list = Array.isArray(data) ? data : [];

  // DEBUG — remove once status behaviour is confirmed
  const bulbs = list.filter((d) => Number(d.eleType) === 2);
  console.log(
    `[HuaweiAPI] getDeviceList hostId=${hostId} → ${list.length} devices, ${bulbs.length} bulbs`
  );
  const sample = bulbs.slice(0, 5).map((d) => ({
    name: d.eleName,
    eleId: d.eleId,
    eleStatus: d.eleStatus,
    hasStatus: 'eleStatus' in d,
  }));
  console.log('[HuaweiAPI] eleStatus sample (first 5 bulbs):', JSON.stringify(sample));

  return list;
}

export async function controlHuaweiBulb(params: {
  hostId: string;
  eleId: string;
  userName: string;
  turnOn: boolean;
  ip?: string;
  prot?: string;
}): Promise<void> {
  const { hostId, eleId, userName, turnOn, ip = '127.0.0.1', prot = '8080' } = params;
  await request<string>('/ctlDeviceWeb', {
    ctlType: '1',
    hostId,
    eleId,
    eleCmd: turnOn ? '1' : '0',
    userName,
    ip,
    prot,
  });
}

// ---------------------------------------------------------------------------
// Dedicated ON/OFF power state store
// Stored separately from the full device list so syncs never wipe it.
// Key: Huawei eleId   Value: true = ON, false = OFF
// ---------------------------------------------------------------------------
const POWER_STATE_KEY = 'domotics_power_state';

export async function savePowerState(eleId: string, isOn: boolean): Promise<void> {
  const { storage } = await import('../utils/storage');
  const raw = await storage.getItem(POWER_STATE_KEY);
  let current: Record<string, boolean> = {};
  try {
    if (raw) current = JSON.parse(raw) as Record<string, boolean>;
  } catch { /* start fresh */ }
  current[eleId] = isOn;
  await storage.setItem(POWER_STATE_KEY, JSON.stringify(current));
}

export async function loadAllPowerStates(): Promise<Record<string, boolean>> {
  const { storage } = await import('../utils/storage');
  const raw = await storage.getItem(POWER_STATE_KEY);
  if (!raw) {
    console.log('[PowerState] store is empty (no toggles saved yet)');
    return {};
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    console.log('[PowerState] loaded:', JSON.stringify(parsed));
    return parsed;
  } catch {
    return {};
  }
}

export async function getStoredHuaweiCredentials(): Promise<StoredHuaweiCredentials | null> {
  // Lazy import to avoid coupling service module load with storage init.
  const { storage } = await import('../utils/storage');
  const raw = await storage.getItem('auth_credentials');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredHuaweiCredentials;
    if (!parsed?.userName || !parsed?.userPwd) return null;
    return parsed;
  } catch {
    return null;
  }
}

// We currently support only bulb ON/OFF, so we sync only eleType=2 devices.
function isBulbDevice(device: HuaweiDevice): boolean {
  return Number(device.eleType) === 2;
}

function resolveDevicePowerState(
  eleStatus: unknown,
  fallbackState: boolean
): boolean {
  if (typeof eleStatus === 'boolean') {
    return eleStatus;
  }
  const normalized = Number(eleStatus);
  if (!Number.isNaN(normalized)) {
    // Huawei docs: 0=Off, 1=On, 2=Stop
    return normalized === 1;
  }
  return fallbackState;
}

export async function syncHuaweiGatewayAreasAndBulbs(params: {
  localGatewayId: string;
  hostId: string;
  previousPowerByDeviceId?: Record<string, boolean>;
}): Promise<{ areas: SyncedArea[]; devices: SyncedDevice[] }> {
  const { localGatewayId, hostId, previousPowerByDeviceId = {} } = params;
  const [areasResponse, devicesResponse] = await Promise.all([
    getHuaweiAreaList(hostId),
    getHuaweiDeviceList(hostId),
  ]);

  const allAreaCodes = areasResponse
    .map((area) => String(area.areaCode ?? '').trim())
    .filter(Boolean);
  const hasUniqueAreaCodes = new Set(allAreaCodes).size > 1;

  const areaCodeToArea = new Map<string, SyncedArea>();
  const syncedAreas: SyncedArea[] = [];

  areasResponse.forEach((area, index) => {
    const rawCode = String(area.areaCode ?? '').trim();
    const resolvedCode =
      hasUniqueAreaCodes && rawCode !== '' ? rawCode : String(index);
    const areaId = `area_hw_${localGatewayId}_${resolvedCode}`;
    const syncedArea: SyncedArea = {
      id: areaId,
      name: (area.areaName || `Area ${resolvedCode}`).trim(),
      gatewayId: localGatewayId,
    };
    syncedAreas.push(syncedArea);
    areaCodeToArea.set(resolvedCode, syncedArea);
  });

  const syncedDevices: SyncedDevice[] = [];
  devicesResponse.forEach((device) => {
    if (!isBulbDevice(device)) return;

    const areaCode = String(device.eleAreaCode ?? '').trim();
    let linkedArea = areaCodeToArea.get(areaCode);
    if (!linkedArea) {
      const fallbackArea: SyncedArea = {
        id: `area_hw_${localGatewayId}_${areaCode || 'unknown'}`,
        name: `Area ${areaCode || 'Unknown'}`,
        gatewayId: localGatewayId,
      };
      linkedArea = fallbackArea;
      areaCodeToArea.set(areaCode || 'unknown', fallbackArea);
      syncedAreas.push(fallbackArea);
    }

    syncedDevices.push({
      id: `device_hw_${localGatewayId}_${device.eleId}`,
      name: (device.eleName || `Bulb ${device.eleId}`).trim(),
      areaId: linkedArea.id,
      deviceTypeId: 'light',
      deviceId: String(device.eleId),
      factory:
        device.eleFactoryType === undefined
          ? undefined
          : String(device.eleFactoryType),
      isOn:
        resolveDevicePowerState(
          device.eleStatus,
          previousPowerByDeviceId[String(device.eleId)] ?? false
        ),
    });
  });

  // DEBUG — remove once status behaviour is confirmed
  console.log(
    `[HuaweiSync] ${syncedDevices.length} bulbs synced. isOn values:`,
    JSON.stringify(
      syncedDevices.map((d) => ({ name: d.name, id: d.deviceId, isOn: d.isOn }))
    )
  );

  return { areas: syncedAreas, devices: syncedDevices };
}

/** Run a scene: set power for each device; for Huawei bulbs also call control API and save power state. */
export async function runSceneWithHuaweiSync(params: {
  scene: { deviceIds: string[]; actions: Record<string, { power?: boolean }> };
  devices: Array<{ id: string; deviceId?: string; deviceTypeId?: string }>;
  setDevicePower: (id: string, isOn: boolean) => Promise<void>;
  selectedGateway: { gatewayId: string } | null;
  getCredentials: () => Promise<{ userName: string } | null>;
}): Promise<void> {
  const { scene, devices, setDevicePower, selectedGateway, getCredentials } = params;
  const deviceMap = new Map(devices.map((d) => [d.id, d]));

  for (const deviceRecordId of scene.deviceIds) {
    const device = deviceMap.get(deviceRecordId);
    const power = scene.actions[deviceRecordId]?.power ?? false;
    if (!device) {
      await setDevicePower(deviceRecordId, power);
      continue;
    }
    const isBulb = device.deviceTypeId === 'light';
    const eleId = device.deviceId;
    if (isBulb && eleId && selectedGateway) {
      const creds = await getCredentials();
      if (creds?.userName) {
        try {
          await controlHuaweiBulb({
            hostId: selectedGateway.gatewayId,
            eleId,
            userName: creds.userName,
            turnOn: power,
          });
          await savePowerState(eleId, power);
        } catch (e) {
          console.warn('[runScene] Huawei control failed for', eleId, e);
        }
      }
    }
    await setDevicePower(deviceRecordId, power);
  }
}

export async function registerHuaweiUser(_params: {
  userName: string;
  userPwd: string;
  fullName?: string;
}): Promise<never> {
  throw new Error(
    'Registration API is not provided in Huawei Smart WEB Interface docs. Please share registration endpoint details.'
  );
}

