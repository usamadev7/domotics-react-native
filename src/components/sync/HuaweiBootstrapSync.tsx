import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import {
  getHuaweiGatewayList,
  getStoredHuaweiCredentials,
  loadAllPowerStates,
  syncHuaweiGatewayAreasAndBulbs,
} from '../../services/huaweiSmartApi';

const HuaweiBootstrapSync: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { setGatewaysData } = useGateways();
  const { setAreasData } = useAreas();
  const { setDevicesData } = useDevices();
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

        // Use the dedicated power state store as the authoritative source.
        // This is a small {eleId: boolean} map written every time the user
        // toggles a bulb, so it always has the correct last-known state.
        const previousPowerByDeviceId = await loadAllPowerStates();

        const synced = await syncHuaweiGatewayAreasAndBulbs({
          localGatewayId: mapped[0].id,
          hostId: mapped[0].gatewayId,
          previousPowerByDeviceId,
        });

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
    // Intentionally NOT including devices — reading in-memory devices caused an
    // infinite re-sync loop whenever setDevicesData updated the context.
    // Power state is now read directly from the persistent store instead.
  }, [isAuthenticated, isLoading, setGatewaysData, setAreasData, setDevicesData]);

  return null;
};

export default HuaweiBootstrapSync;

