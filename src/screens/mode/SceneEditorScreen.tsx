import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { RootStackParamList } from '../../navigation/types';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import { SceneDeviceAction, Weekday, useScenes } from '../../contexts/SceneContext';

type SceneEditorScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SceneEditor'>;
  route: RouteProp<RootStackParamList, 'SceneEditor'>;
};

const WEEKDAYS: { id: Weekday; label: string }[] = [
  { id: 'mon', label: 'Mon' },
  { id: 'tue', label: 'Tue' },
  { id: 'wed', label: 'Wed' },
  { id: 'thu', label: 'Thu' },
  { id: 'fri', label: 'Fri' },
  { id: 'sat', label: 'Sat' },
  { id: 'sun', label: 'Sun' },
];

const isValidTime = (value: string) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);

const SceneEditorScreen: React.FC<SceneEditorScreenProps> = ({ navigation, route }) => {
  const { selectedGateway } = useGateways();
  const { getAreasByGatewayId } = useAreas();
  const { devices, setDevicePower } = useDevices();
  const { addScene, updateScene, getSceneById } = useScenes();

  const sceneId = route.params?.sceneId;
  const existingScene = sceneId ? getSceneById(sceneId) : undefined;

  const [name, setName] = useState(existingScene?.name ?? '');
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<string[]>(existingScene?.deviceIds ?? []);
  const [actions, setActions] = useState<Record<string, SceneDeviceAction>>(existingScene?.actions ?? {});
  const [scheduleDays, setScheduleDays] = useState<Weekday[]>(existingScene?.schedule?.days ?? []);
  const [scheduleTime, setScheduleTime] = useState(existingScene?.schedule?.time ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devicePickerVisible, setDevicePickerVisible] = useState(false);

  const devicesById = useMemo(() => Object.fromEntries(devices.map((d) => [d.id, d])), [devices]);

  useEffect(() => {
    navigation.setOptions({
      title: existingScene ? 'Edit scene' : 'Create scene',
      headerBackTitle: 'Back',
    });
  }, [existingScene, navigation]);

  const areas = useMemo(() => {
    if (!selectedGateway) return [];
    return getAreasByGatewayId(selectedGateway.id);
  }, [getAreasByGatewayId, selectedGateway]);

  const devicesByAreaId = useMemo(() => {
    const byArea: Record<string, typeof devices> = {};
    for (const a of areas) byArea[a.id] = [];
    for (const d of devices) {
      if (!byArea[d.areaId]) continue;
      byArea[d.areaId].push(d);
    }
    return byArea;
  }, [areas, devices]);

  useEffect(() => {
    setActions((prev) => {
      const next: Record<string, SceneDeviceAction> = {};
      for (const id of selectedDeviceIds) {
        next[id] = prev[id] ?? { power: devicesById[id]?.isOn ?? false };
      }
      return next;
    });
  }, [devicesById, selectedDeviceIds]);

  const toggleSelectedDevice = (id: string) => {
    setSelectedDeviceIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  };

  const setDeviceActionPower = (deviceId: string, power: boolean) => {
    setActions((prev) => ({ ...prev, [deviceId]: { power } }));
  };

  const toggleScheduleDay = (day: Weekday) => {
    setScheduleDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleRunNow = async () => {
    if (selectedDeviceIds.length === 0) return;
    try {
      await Promise.all(
        selectedDeviceIds.map((id) => setDevicePower(id, actions[id]?.power ?? false))
      );
      Alert.alert('Scene executed', 'Devices were updated.');
    } catch (e) {
      Alert.alert('Failed to run scene', e instanceof Error ? e.message : 'Please try again.');
    }
  };

  const handleSave = async () => {
    setError(null);
    if (!selectedGateway) {
      setError('No gateway selected');
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a scene name');
      return;
    }
    if (selectedDeviceIds.length === 0) {
      setError('Please add at least one device');
      return;
    }
    for (const id of selectedDeviceIds) {
      if (!actions[id] || typeof actions[id].power !== 'boolean') {
        setError('Please set an action for all selected devices');
        return;
      }
    }

    const hasScheduleDays = scheduleDays.length > 0;
    const hasScheduleTime = scheduleTime.trim().length > 0;
    if (hasScheduleDays !== hasScheduleTime) {
      setError('To schedule, select days and a time');
      return;
    }
    if (hasScheduleTime && !isValidTime(scheduleTime.trim())) {
      setError('Please enter time as HH:MM (24h)');
      return;
    }

    setSaving(true);
    try {
      const schedule =
        hasScheduleDays && hasScheduleTime
          ? { days: scheduleDays, time: scheduleTime.trim() }
          : undefined;
      if (existingScene) {
        await updateScene(existingScene.id, {
          name: trimmedName,
          gatewayId: selectedGateway.id,
          deviceIds: selectedDeviceIds,
          actions,
          schedule,
        });
      } else {
        await addScene({
          name: trimmedName,
          gatewayId: selectedGateway.id,
          deviceIds: selectedDeviceIds,
          actions,
          schedule,
        });
      }
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save scene');
    } finally {
      setSaving(false);
    }
  };

  if (!selectedGateway) {
    return (
      <ScrollView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6 py-12">
          <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
            <Ionicons name="settings-outline" size={40} color="#6B6B6B" />
          </View>
          <Text className="text-lg font-semibold text-gray-900 mb-2">No gateway selected</Text>
          <Text className="text-base text-gray-600 text-center max-w-xs">
            Select a gateway in the Gateway tab. Scenes are separate for each gateway.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-white"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-sm text-gray-500 mb-2">Scene for: {selectedGateway.name}</Text>
          <Input
            label="Scene name"
            placeholder="e.g. Evening mode"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <View className="mt-2">
            <Text className="text-base font-semibold text-gray-900 mb-2">Devices</Text>
            <Text className="text-sm text-gray-600 mb-3">
              Add devices and define what should happen when this scene runs.
            </Text>
            <TouchableOpacity
              onPress={() => setDevicePickerVisible(true)}
              className="h-14 rounded-xl border-2 border-dashed border-gray-300 flex-row justify-center items-center"
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={24} color="#6B6B6B" />
              <Text className="text-base font-medium text-gray-600 ml-2">Add devices</Text>
              {selectedDeviceIds.length > 0 && (
                <View className="ml-3 px-2 py-1 rounded-full bg-gray-100">
                  <Text className="text-xs font-semibold text-gray-700">
                    {selectedDeviceIds.length} selected
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {selectedDeviceIds.length > 0 && (
            <View className="mt-6">
              <Text className="text-base font-semibold text-gray-900 mb-2">Device actions</Text>
              <Text className="text-sm text-gray-600 mb-3">
                Choose ON/OFF for each selected device.
              </Text>
              {selectedDeviceIds.map((id) => {
                const d = devicesById[id];
                if (!d) return null;
                const power = actions[id]?.power ?? false;
                return (
                  <View
                    key={id}
                    className="flex-row items-center justify-between py-3 px-4 mb-2 rounded-xl border border-gray-200"
                  >
                    <View className="flex-1 mr-3">
                      <Text className="text-base font-medium text-gray-900">{d.name}</Text>
                      <Text className="text-xs text-gray-500" numberOfLines={1}>
                        {power ? 'Will turn ON' : 'Will turn OFF'}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <TouchableOpacity
                        onPress={() => setDeviceActionPower(id, true)}
                        className={`px-3 py-2 rounded-full mr-2 ${power ? 'bg-green-100' : 'bg-gray-100'}`}
                        activeOpacity={0.8}
                      >
                        <Text className={`text-xs font-semibold ${power ? 'text-green-700' : 'text-gray-600'}`}>
                          ON
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setDeviceActionPower(id, false)}
                        className={`px-3 py-2 rounded-full ${!power ? 'bg-red-100' : 'bg-gray-100'}`}
                        activeOpacity={0.8}
                      >
                        <Text className={`text-xs font-semibold ${!power ? 'text-red-700' : 'text-gray-600'}`}>
                          OFF
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <View className="mt-6">
            <Text className="text-base font-semibold text-gray-900 mb-2">Schedule (optional)</Text>
            <Text className="text-sm text-gray-600 mb-3">
              Select days and a time. You can still run the scene anytime.
            </Text>
            <View className="flex-row flex-wrap mb-3">
              {WEEKDAYS.map((d) => {
                const active = scheduleDays.includes(d.id);
                return (
                  <TouchableOpacity
                    key={d.id}
                    onPress={() => toggleScheduleDay(d.id)}
                    className={`px-3 py-2 rounded-full mr-2 mb-2 border ${active ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}
                    activeOpacity={0.8}
                  >
                    <Text className={`text-xs font-semibold ${active ? 'text-red-800' : 'text-gray-700'}`}>
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Input
              label="Time (24h)"
              placeholder="HH:MM"
              value={scheduleTime}
              onChangeText={setScheduleTime}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="numbers-and-punctuation"
            />
          </View>

          {error && <Text className="text-sm text-red-600 mt-2">{error}</Text>}

          <View className="mt-6">
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              className="bg-red-800 h-14 rounded-xl justify-center items-center"
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">
                {saving ? 'Saving…' : existingScene ? 'Save scene' : 'Create scene'}
              </Text>
            </TouchableOpacity>
            {selectedDeviceIds.length > 0 && (
              <TouchableOpacity
                onPress={handleRunNow}
                className="mt-3 h-14 rounded-xl border-2 border-gray-200 justify-center items-center"
                activeOpacity={0.8}
              >
                <Text className="text-base font-semibold text-gray-900">Run now</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={devicePickerVisible}
        onClose={() => setDevicePickerVisible(false)}
        title="Add devices"
        fullScreen
      >
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 40 }}>
          <Text className="text-sm text-gray-600 mb-4">
            Devices are grouped by area. Tap to select.
          </Text>
          {areas.length === 0 ? (
            <View className="items-center py-10">
              <View className="w-16 h-16 bg-gray-100 rounded-full justify-center items-center mb-3">
                <Ionicons name="location-outline" size={34} color="#6B6B6B" />
              </View>
              <Text className="text-lg font-semibold text-gray-900 mb-1">No areas yet</Text>
              <Text className="text-sm text-gray-600 text-center max-w-xs">
                Create areas and add devices first.
              </Text>
            </View>
          ) : (
            areas.map((area) => {
              const areaDevices = devicesByAreaId[area.id] ?? [];
              return (
                <View key={area.id} className="mb-6">
                  <Text className="text-sm font-semibold text-gray-900 mb-2">{area.name}</Text>
                  {areaDevices.length === 0 ? (
                    <Text className="text-sm text-gray-500">No devices in this area</Text>
                  ) : (
                    areaDevices.map((d) => {
                      const selected = selectedDeviceIds.includes(d.id);
                      return (
                        <TouchableOpacity
                          key={d.id}
                          onPress={() => toggleSelectedDevice(d.id)}
                          className="flex-row items-center justify-between py-4 px-4 mb-2 rounded-xl border border-gray-200"
                          activeOpacity={0.8}
                        >
                          <View className="flex-1 mr-3">
                            <Text className="text-base font-medium text-gray-900">{d.name}</Text>
                            <Text className="text-xs text-gray-500" numberOfLines={1}>
                              {d.deviceTypeId}
                            </Text>
                          </View>
                          <View
                            className={`w-8 h-8 rounded-full items-center justify-center ${selected ? 'bg-red-800' : 'bg-gray-100'}`}
                          >
                            <Ionicons
                              name={selected ? 'checkmark' : 'add'}
                              size={18}
                              color={selected ? '#FFFFFF' : '#6B6B6B'}
                            />
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </View>
              );
            })
          )}
          <TouchableOpacity
            onPress={() => setDevicePickerVisible(false)}
            className="mt-2 bg-red-800 h-14 rounded-xl justify-center items-center"
            activeOpacity={0.8}
          >
            <Text className="text-base font-semibold text-white">Done</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </>
  );
};

export default SceneEditorScreen;

