import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import {
  getHuaweiGatewayList,
  getStoredHuaweiCredentials,
  syncHuaweiGatewayAreasAndBulbs,
} from '../../services/huaweiSmartApi';

const HuaweiBootstrapSync: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { setGatewaysData } = useGateways();
  const { setAreasData } = useAreas();
  const { devices, setDevicesData } = useDevices();
  const lastSyncedUserRef = React.useRef<string | null>(null);
  const syncingRef = React.useRef(false);

  React.useEffect(() => {
    if (!isAuthenticated) {
      lastSyncedUserRef.current = null;
    }
  }, [isAuthenticated]);

  React.useEffect(() => {
    const run = async () => {
      if (isLoading || !isAuthenticated || syncingRef.current) return;

      const creds = await getStoredHuaweiCredentials();
      if (!creds?.userName) return;
      if (lastSyncedUserRef.current === creds.userName) return;

      syncingRef.current = true;
      try {
        const gateways = await getHuaweiGatewayList(creds.userName);
        const mapped = gateways.map((gateway) => ({
          id: `gw_${gateway.gatewayId}`,
          name: gateway.gatewayName?.trim() || gateway.gatewayId,
          gatewayId: gateway.gatewayId,
          password: gateway.gatewayPwd,
        }));

        await setGatewaysData(mapped, mapped[0]?.id ?? null);

        if (!mapped[0]) {
          await setAreasData([]);
          await setDevicesData([]);
          lastSyncedUserRef.current = creds.userName;
          return;
        }

        const selectedGateway = mapped[0];
        const previousPowerByDeviceId = Object.fromEntries(
          devices
            .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
            .map((d) => [String(d.deviceId), !!d.isOn])
        );
        const synced = await syncHuaweiGatewayAreasAndBulbs({
          localGatewayId: selectedGateway.id,
          hostId: selectedGateway.gatewayId,
          previousPowerByDeviceId,
        });

        // Replace stale/demo cache with latest data for authenticated user.
        await setAreasData(synced.areas);
        await setDevicesData(synced.devices);
        lastSyncedUserRef.current = creds.userName;
      } catch (error) {
        console.error('Bootstrap Huawei sync failed:', error);
      } finally {
        syncingRef.current = false;
      }
    };

    run();
  }, [isAuthenticated, isLoading, setGatewaysData, setAreasData, setDevicesData, devices]);

  return null;
};

export default HuaweiBootstrapSync;

