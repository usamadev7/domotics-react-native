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

        const synced = await syncHuaweiGatewayAreasAndBulbs({
          localGatewayId: mapped[0].id,
          hostId: mapped[0].gatewayId,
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
  }, [isAuthenticated, isLoading, setGatewaysData, setAreasData, setDevicesData]);

  return null;
};

export default HuaweiBootstrapSync;

