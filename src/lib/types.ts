export interface TimeUnit {
  id: number;
  title: string;
  description: string | null;
  timestamp: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  media?: MediaItem[];
}

export interface MediaItem {
  id: number;
  time_unit_id: number;
  type: 'image' | 'video' | 'gif' | 'audio';
  filename: string;
  filepath: string;
  order_num: number;
  created_at: string;
}

export interface CreateTimeUnitInput {
  title: string;
  description?: string;
  timestamp: string;
  location?: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateTimeUnitInput {
  title?: string;
  description?: string;
  timestamp?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
}
