export type DecorationStyleId = 'modern' | 'cream' | 'luxury';

export type RoomId = 'living' | 'master' | 'kitchen' | 'bath';

export interface MapPosition {
  x: number;
  y: number;
}

export interface DecorationStyle {
  id: DecorationStyleId;
  name: string;
  summary: string;
  palette: {
    wall: string;
    floor: string;
    trim: string;
    sofa: string;
    furniture: string;
    accent: string;
    metal: string;
  };
}

export interface Building {
  id: string;
  name: string;
  floors: number;
  delivery: string;
  summary: string;
}

export interface HouseType {
  id: string;
  communityId: string;
  name: string;
  area: number;
  rooms: string;
  orientation: string;
  price: string;
  unitPrice: string;
  imageTheme: string;
  highlights: string[];
  roomSummary: Record<RoomId, string>;
}

export interface Community {
  id: string;
  name: string;
  region: string;
  address: string;
  price: string;
  houseTypeCount: number;
  position: MapPosition;
  summary: string;
  buildings: Building[];
  houseTypes: HouseType[];
}

export interface Favorite {
  houseTypeId: string;
  styleId: DecorationStyleId;
}
