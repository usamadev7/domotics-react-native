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
  { id: 'switch', name: 'Interruttore', category: 'Lightings', icon: 'swap-horizontal' },
  { id: 'socket', name: 'Presa', category: 'Lightings', icon: 'flash-outline' },
  { id: 'light', name: 'Lampadina', category: 'Lightings', icon: 'bulb-outline' },
  { id: 'dimmer_light', name: 'Luce dimmerabile', category: 'Lightings', icon: 'sunny-outline' },
  { id: 'color_led', name: 'LED RGB', category: 'Lightings', icon: 'color-palette-outline' },
  { id: 'led_strips', name: 'Strisce LED', category: 'Lightings', icon: 'ribbon-outline' },
  { id: 'dimmer', name: 'Dimmer', category: 'Lightings', icon: 'partly-sunny-outline' },
  { id: 'mode_switch', name: 'Interruttore modalità', category: 'Lightings', icon: 'grid-outline' },
  // Curtains
  { id: 'curtain_switch', name: 'Interruttore tende', category: 'Curtains', icon: 'play-skip-back' },
  { id: 'curtain', name: 'Tenda', category: 'Curtains', icon: 'business-outline' },
  { id: 'door', name: 'Porta', category: 'Curtains', icon: 'key-outline' },
  { id: 'window', name: 'Finestra', category: 'Curtains', icon: 'copy-outline' },
  { id: 'roller_shutter', name: 'Tapparella', category: 'Curtains', icon: 'resize-outline' },
  { id: 'shutter', name: 'Persiana', category: 'Curtains', icon: 'remove-outline' },
  { id: 'inching', name: 'Impulso', category: 'Curtains', icon: 'ellipsis-vertical' },
  { id: 'vertical_blind', name: 'Tenda verticale', category: 'Curtains', icon: 'reorder-four-outline' },
  { id: 'tent', name: 'Tenda da sole', category: 'Curtains', icon: 'umbrella-outline' },
  { id: 'rolling_gate', name: 'Cancello scorrevole', category: 'Curtains', icon: 'git-merge-outline' },
  { id: 'shade', name: 'Schermo', category: 'Curtains', icon: 'water-outline' },
  { id: 'wave_ceiling', name: 'Soffitto onda', category: 'Curtains', icon: 'pulse-outline' },
  { id: 'vertical', name: 'Verticale', category: 'Curtains', icon: 'reorder-three-outline' },
  { id: 'fingerprint', name: 'Impronta', category: 'Curtains', icon: 'finger-print-outline' },
  // Livings
  { id: 'hanger', name: 'Appendiabiti', category: 'Livings', icon: 'shirt-outline' },
  { id: 'valve', name: 'Valvola', category: 'Livings', icon: 'water-outline' },
  { id: 'sweeper', name: 'Spazzatrice', category: 'Livings', icon: 'brush-outline' },
  { id: 'air_purifier', name: 'Purificatore aria', category: 'Livings', icon: 'leaf-outline' },
  { id: 'hygrometer', name: 'Igrometro', category: 'Livings', icon: 'rainy-outline' },
  { id: 'wrt', name: 'W.R.T', category: 'Livings', icon: 'partly-sunny-outline' },
  { id: 'fan', name: 'Ventilatore', category: 'Livings', icon: 'snow-outline' },
  { id: 'exhaust_fan', name: 'Aspiratore', category: 'Livings', icon: 'airplane-outline' },
  { id: 'fish', name: 'Acquario', category: 'Livings', icon: 'fish-outline' },
  { id: 'pm25', name: 'PM2.5', category: 'Livings', icon: 'analytics-outline' },
  { id: 'purifier', name: 'Depuratore', category: 'Livings', icon: 'water-outline' },
  // Appliances
  { id: 'air_condition', name: 'Condizionatore', category: 'Appliances', icon: 'snow-outline' },
  { id: 'tv', name: 'TV', category: 'Appliances', icon: 'tv-outline' },
  { id: 'tv_box', name: 'Decoder TV', category: 'Appliances', icon: 'hardware-chip-outline' },
  { id: 'music', name: 'Musica', category: 'Appliances', icon: 'musical-notes-outline' },
  { id: 'amplifier', name: 'Amplificatore', category: 'Appliances', icon: 'volume-high-outline' },
  { id: 'heater', name: 'Stufa', category: 'Appliances', icon: 'flame-outline' },
  { id: 'projector', name: 'Proiettore', category: 'Appliances', icon: 'videocam-outline' },
  { id: 'floor_heater', name: 'Riscaldamento a pavimento', category: 'Appliances', icon: 'thermometer-outline' },
  { id: 'central_air', name: 'Climatizzazione centralizzata', category: 'Appliances', icon: 'cloudy-outline' },
  // Alarms
  { id: 'smoke', name: 'Fumo', category: 'Alarms', icon: 'warning-outline' },
  { id: 'gas', name: 'Gas', category: 'Alarms', icon: 'flame-outline' },
  { id: 'magnet', name: 'Contatto magnetico', category: 'Alarms', icon: 'magnet-outline' },
  { id: 'ir_sensor', name: 'Sensore IR', category: 'Alarms', icon: 'radio-outline' },
  { id: 'emergency', name: 'Emergenza', category: 'Alarms', icon: 'alert-circle-outline' },
  { id: 'window_sensor', name: 'Sensore finestra', category: 'Alarms', icon: 'copy-outline' },
  { id: 'ir_radiation', name: 'Raggi IR', category: 'Alarms', icon: 'radio-outline' },
  { id: 'ir_fence', name: 'Barriera IR', category: 'Alarms', icon: 'scan-outline' },
  { id: 'water_sensor', name: 'Sensore acqua', category: 'Alarms', icon: 'water-outline' },
  { id: 'audible_alarm', name: 'Sirena', category: 'Alarms', icon: 'notifications-outline' },
  { id: 'security_key', name: 'Chiave sicurezza', category: 'Alarms', icon: 'key-outline' },
  { id: 'carbon', name: 'Monossido', category: 'Alarms', icon: 'ellipse-outline' },
];

export function getDeviceTypeById(id: DeviceTypeId): DeviceType | undefined {
  return DEVICE_TYPES.find((t) => t.id === id);
}

export function getDeviceTypesByCategory(category: DeviceCategory): DeviceType[] {
  return DEVICE_TYPES.filter((t) => t.category === category);
}
