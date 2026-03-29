import { Alert, Device, EnergyData } from "./types";

export const RATES = {
  peak: 0.15, // $/kWh
  offPeak: 0.10, // $/kWh
};

export const MOCK_DAILY_DATA: EnergyData[] = Array.from({ length: 24 }, (_, i) => ({
  date: `${i}:00`,
  usage: Math.random() * 5,
  cost: Math.random() * 0.75,
}));

export const MOCK_WEEKLY_DATA: EnergyData[] = [
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
].map(day => ({
  date: day,
  usage: Math.random() * 50 + 20,
  cost: Math.random() * 7.5 + 3,
}));

export const MOCK_MONTHLY_DATA: EnergyData[] = Array.from({ length: 30 }, (_, i) => ({
  date: `Day ${i + 1}`,
  usage: Math.random() * 40 + 15,
  cost: Math.random() * 6 + 2,
}));

export const MOCK_DEVICES: Device[] = [
  { id: '1', name: 'Air Conditioner', type: 'HVAC', usage: 15.5, status: 'active' },
  { id: '2', name: 'Refrigerator', type: 'Appliance', usage: 3.2, status: 'active' },
  { id: '3', name: 'Living Room Lights', type: 'Lighting', usage: 0.8, status: 'inactive' },
  { id: '4', name: 'Washing Machine', type: 'Appliance', usage: 1.5, status: 'inactive' },
  { id: '5', name: 'TV & Console', type: 'Electronics', usage: 1.2, status: 'active' },
];

export const MOCK_ALERTS: Alert[] = [
  { id: '1', message: 'High usage detected (Peak hours)', severity: 'high', timestamp: '2023-10-27T18:00:00Z' },
  { id: '2', message: 'Device "Air Conditioner" running for > 8h', severity: 'medium', timestamp: '2023-10-27T14:30:00Z' },
  { id: '3', message: 'Weekly budget projected to be exceeded', severity: 'low', timestamp: '2023-10-26T09:00:00Z' },
];
