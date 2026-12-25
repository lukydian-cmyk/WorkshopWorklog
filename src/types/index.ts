export type Shift = 'Pagi' | 'Siang' | 'Malam';
export type SyncStatus = 'synced' | 'pending';

export type AuthUser = {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
};

export type WorkerSettings = {
  shift: Shift;
  defaultProductCode: string;
  defaultProductName: string;
};

export type ActiveSession = {
  id: string;
  userId: string;
  workerName: string;
  shift: Shift;
  productCode: string;
  productName: string;
  startedAt: string;
};

export type WorkSession = ActiveSession & {
  endedAt: string;
  durationSec: number;
  quantity: number;
  unitsPerHour: number;
  syncStatus: SyncStatus;
  createdAt: string;
};

export type PersonalSummary = {
  sessions: number;
  totalQuantity: number;
  totalDurationSec: number;
};

export type WorkerComparison = {
  userId: string;
  workerName: string;
  sessions: number;
  totalQuantity: number;
  totalDurationSec: number;
  unitsPerHour: number;
};

export type ProductMaster = {
  productCode: string;
  productName: string;
  sessions: number;
  totalQuantity: number;
  totalDurationSec: number;
  averageDurationSec: number;
  secondsPerUnit: number;
  unitsPerHour: number;
};
