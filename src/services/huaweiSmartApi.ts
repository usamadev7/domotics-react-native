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

export async function registerHuaweiUser(_params: {
  userName: string;
  userPwd: string;
  fullName?: string;
}): Promise<never> {
  throw new Error(
    'Registration API is not provided in Huawei Smart WEB Interface docs. Please share registration endpoint details.'
  );
}

