/**
 * Device type definitions: id, display name, category, and icon (Ionicons name).
 * Input fields per device are defined in DEVICE_INPUT_FIELDS.json.
 */
export type DeviceTypeId = string;

export type DeviceType = {
  id: DeviceTypeId;
  name: string;
  category: DeviceCategory;
  icon: string; // Ionicons name
};

export type DeviceCategory = 'Lightings' | 'Curtains' | 'Livings' | 'Appliances' | 'Alarms';

export const DEVICE_CATEGORIES: DeviceCategory[] = [
  'Lightings',
  'Curtains',
  'Livings',
  'Appliances',
  'Alarms',
];

export const DEVICE_TYPES: DeviceType[] = [
  // Lightings
  { id: 'switch', name: 'Switch', category: 'Lightings', icon: 'swap-horizontal' },
  { id: 'socket', name: 'Socket', category: 'Lightings', icon: 'flash-outline' },
  { id: 'light', name: 'Light', category: 'Lightings', icon: 'bulb-outline' },
  { id: 'dimmer_light', name: 'Dimmer Light', category: 'Lightings', icon: 'sunny-outline' },
  { id: 'color_led', name: 'Color LED', category: 'Lightings', icon: 'color-palette-outline' },
  { id: 'led_strips', name: 'LED Strips', category: 'Lightings', icon: 'ribbon-outline' },
  { id: 'dimmer', name: 'Dimmer', category: 'Lightings', icon: 'partly-sunny-outline' },
  { id: 'mode_switch', name: 'Mode Switch', category: 'Lightings', icon: 'grid-outline' },
  // Curtains
  { id: 'curtain_switch', name: 'Curtain Switch', category: 'Curtains', icon: 'play-skip-back' },
  { id: 'curtain', name: 'Curtain', category: 'Curtains', icon: 'business-outline' },
  { id: 'door', name: 'Door', category: 'Curtains', icon: 'key-outline' },
  { id: 'window', name: 'Window', category: 'Curtains', icon: 'copy-outline' },
  { id: 'roller_shutter', name: 'Roller Shutter', category: 'Curtains', icon: 'resize-outline' },
  { id: 'shutter', name: 'Shutter', category: 'Curtains', icon: 'remove-outline' },
  { id: 'inching', name: 'Inching', category: 'Curtains', icon: 'ellipsis-vertical' },
  { id: 'vertical_blind', name: 'Vertical Blind', category: 'Curtains', icon: 'reorder-four-outline' },
  { id: 'tent', name: 'Tent', category: 'Curtains', icon: 'umbrella-outline' },
  { id: 'rolling_gate', name: 'Rolling Gate', category: 'Curtains', icon: 'git-merge-outline' },
  { id: 'shade', name: 'Shade', category: 'Curtains', icon: 'water-outline' },
  { id: 'wave_ceiling', name: 'Wave Ceiling', category: 'Curtains', icon: 'pulse-outline' },
  { id: 'vertical', name: 'Vertical', category: 'Curtains', icon: 'reorder-three-outline' },
  { id: 'fingerprint', name: 'Fingerprint', category: 'Curtains', icon: 'finger-print-outline' },
  // Livings
  { id: 'hanger', name: 'Hanger', category: 'Livings', icon: 'shirt-outline' },
  { id: 'valve', name: 'Valve', category: 'Livings', icon: 'water-outline' },
  { id: 'sweeper', name: 'Sweeper', category: 'Livings', icon: 'brush-outline' },
  { id: 'air_purifier', name: 'Air Purifier', category: 'Livings', icon: 'leaf-outline' },
  { id: 'hygrometer', name: 'Hygrometer', category: 'Livings', icon: 'rainy-outline' },
  { id: 'wrt', name: 'W.R.T', category: 'Livings', icon: 'partly-sunny-outline' },
  { id: 'fan', name: 'Fan', category: 'Livings', icon: 'snow-outline' },
  { id: 'exhaust_fan', name: 'Exhaust Fan', category: 'Livings', icon: 'airplane-outline' },
  { id: 'fish', name: 'Fish', category: 'Livings', icon: 'fish-outline' },
  { id: 'pm25', name: 'PM2.5', category: 'Livings', icon: 'analytics-outline' },
  { id: 'purifier', name: 'Purifier', category: 'Livings', icon: 'water-outline' },
  // Appliances
  { id: 'air_condition', name: 'Air-condition', category: 'Appliances', icon: 'snow-outline' },
  { id: 'tv', name: 'TV', category: 'Appliances', icon: 'tv-outline' },
  { id: 'tv_box', name: 'TV Box', category: 'Appliances', icon: 'hardware-chip-outline' },
  { id: 'music', name: 'Music', category: 'Appliances', icon: 'musical-notes-outline' },
  { id: 'amplifier', name: 'Amplifier', category: 'Appliances', icon: 'volume-high-outline' },
  { id: 'heater', name: 'Heater', category: 'Appliances', icon: 'flame-outline' },
  { id: 'projector', name: 'Projector', category: 'Appliances', icon: 'videocam-outline' },
  { id: 'floor_heater', name: 'Floor Heater', category: 'Appliances', icon: 'thermometer-outline' },
  { id: 'central_air', name: 'Central Air', category: 'Appliances', icon: 'cloudy-outline' },
  // Alarms
  { id: 'smoke', name: 'Smoke', category: 'Alarms', icon: 'warning-outline' },
  { id: 'gas', name: 'Gas', category: 'Alarms', icon: 'flame-outline' },
  { id: 'magnet', name: 'Magnet', category: 'Alarms', icon: 'magnet-outline' },
  { id: 'ir_sensor', name: 'IR Sensor', category: 'Alarms', icon: 'radio-outline' },
  { id: 'emergency', name: 'Emergency', category: 'Alarms', icon: 'alert-circle-outline' },
  { id: 'window_sensor', name: 'Window', category: 'Alarms', icon: 'copy-outline' },
  { id: 'ir_radiation', name: 'IR Radiation', category: 'Alarms', icon: 'radio-outline' },
  { id: 'ir_fence', name: 'IR Fence', category: 'Alarms', icon: 'scan-outline' },
  { id: 'water_sensor', name: 'Water Sensor', category: 'Alarms', icon: 'water-outline' },
  { id: 'audible_alarm', name: 'Audible Alarm', category: 'Alarms', icon: 'notifications-outline' },
  { id: 'security_key', name: 'Security Key', category: 'Alarms', icon: 'key-outline' },
  { id: 'carbon', name: 'Carbon', category: 'Alarms', icon: 'ellipse-outline' },
];

export function getDeviceTypeById(id: DeviceTypeId): DeviceType | undefined {
  return DEVICE_TYPES.find((t) => t.id === id);
}

export function getDeviceTypesByCategory(category: DeviceCategory): DeviceType[] {
  return DEVICE_TYPES.filter((t) => t.category === category);
}
