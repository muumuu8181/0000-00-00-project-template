export interface EnergyData {
  date: string;
  usage: number; // kWh
  cost: number;  // Currency
}

export interface Device {
  id: string;
  name: string;
  type: 'HVAC' | 'Lighting' | 'Appliance' | 'Electronics' | 'Other';
  usage: number; // kWh
  status: 'active' | 'inactive';
}

export interface Alert {
  id: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
}

export type ViewMode = 'daily' | 'weekly' | 'monthly';
