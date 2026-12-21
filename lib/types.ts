export type SlotId =
  | 'sun-dinner'
  | 'sun-late'
  | 'mon-dinner'
  | 'tue-dinner'
  | 'wed-lunch'
  | 'wed-dinner'
  | 'wed-late'
  | 'thu-lunch'
  | 'thu-dinner'
  | 'fri-lunch';

export type ActivityCategory =
  | 'Perjalanan'
  | 'Hotel'
  | 'Makan'
  | 'Opsional'
  | 'Dinas'
  | 'Wisata';

export type TabId = 'jadwal' | 'rekap' | 'biaya' | 'info' | 'kuliner';

export type ActivityCheckStatus = 'pending' | 'visited' | 'skipped';

export type CompanionOption = 'Ayah' | 'Bunda' | 'Gyan';

export interface ActivityCheckRecord {
  status: ActivityCheckStatus;
  actualTime?: string;
  updatedAt?: string;
}

export type StorageMode = 'upstash' | 'file';

export interface CulinaryPlace {
  name: string;
  menu: string;
  area: string;
  hours: string;
  slotsLabel: string;
  notes: string;
  source: string;
  mapsUrl: string;
  inRoute: boolean;
  isSkipOption?: boolean;
}

export interface SlotOption {
  placeName: string;
  routeNote: string;
}

export interface SlotMeta {
  id: SlotId;
  label: string;
  dayShort: string;
  mealLabel: string;
}

export interface ActivityItem {
  id: string;
  time: string;
  title: string;
  category: ActivityCategory;
  location?: string;
  durationOrRoute?: string;
  distanceFromPrevious?: string;
  notes?: string;
  mapsUrl?: string;
  slotId?: SlotId;
  isCustom?: boolean;
}

export interface CustomActivityItem {
  id: string;
  dayId: string;
  time: string;
  title: string;
  category: ActivityCategory;
  location?: string;
  notes?: string;
  mapsUrl?: string;
  isCustom: true;
}

export interface NewCustomActivityInput {
  id: string;
  dayId: string;
  title: string;
  time?: string;
  location?: string;
  category: ActivityCategory;
  notes?: string;
  companions?: CompanionOption[];
}

export interface DaySchedule {
  id: string;
  dateIso: string;
  shortLabel: string;
  fullDateLabel: string;
  theme: string;
  stayLabel: string;
  activities: ActivityItem[];
}

export interface TicketItem {
  id: string;
  name: string;
  defaultAdultPrice: number | null;
  defaultChildPrice: number | null;
  unit: string;
  notes: string;
  borobudurMode?: 'courtyard' | 'climb';
}

export interface AccommodationInfo {
  name: string;
  dates: string;
  location: string;
  checkInOut: string;
  notes: string;
  mapsUrl: string;
}

export interface TripTip {
  number: number;
  text: string;
  priority?: boolean;
}

export interface TicketCustomPrice {
  adult: number | null;
  child: number | null;
}

export interface TicketConfig {
  adults: number;
  children: number;
  climbBorobudur: boolean;
  customPrices: Record<string, TicketCustomPrice>;
}

export interface ActivityOverride {
  title?: string;
  time?: string;
  category?: ActivityCategory;
  location?: string;
  durationOrRoute?: string;
  notes?: string;
  mapsUrl?: string;
}

export interface TripState {
  culinaryChoices: Record<SlotId, string>;
  ticketConfig: TicketConfig;
  activityChecks: Record<string, ActivityCheckRecord>;
  dayOrders: Record<string, string[]>;
  customActivities: CustomActivityItem[];
  activityCompanions: Record<string, CompanionOption[]>;
  activityOverrides: Record<string, ActivityOverride>;
  version: number;
  updatedAt: string;
}

export interface TripStatePatch {
  culinaryChoices?: Partial<Record<SlotId, string>>;
  ticketConfig?: {
    adults?: number;
    children?: number;
    climbBorobudur?: boolean;
    customPrices?: Record<string, Partial<TicketCustomPrice>>;
  };
  activityChecks?: Record<string, ActivityCheckRecord | null>;
  dayOrders?: Record<string, string[]>;
  addCustomActivity?: NewCustomActivityInput;
  deleteCustomActivityId?: string;
  activityCompanions?: Record<string, CompanionOption[] | null>;
  activityOverrides?: Record<string, ActivityOverride | null>;
}

export interface ResolvedSlotDetails {
  isSkipped: boolean;
  isCustom: boolean;
  placeName: string;
  location: string;
  routeNote: string;
  menu: string;
  hours: string;
  notes: string;
  mapsUrl: string;
}

export interface CalculatedTicketRow {
  item: TicketItem;
  adultPrice: number | null;
  childPrice: number | null;
  isAdultCustom: boolean;
  isChildCustom: boolean;
  peopleCount: number;
  subtotal: number;
  isExcludedByBorobudurChoice: boolean;
}
