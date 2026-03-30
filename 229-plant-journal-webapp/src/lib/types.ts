export interface Plant {
  id: number;
  name: string;
  species: string | null;
  watering_frequency: number;
  fertilizing_frequency: number;
  created_at: string;
}

export interface Log {
  id: number;
  plant_id: number;
  type: 'water' | 'fertilizer' | 'health' | 'photo';
  note: string | null;
  photo_url: string | null;
  created_at: string;
}
