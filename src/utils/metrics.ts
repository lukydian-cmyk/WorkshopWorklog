import type { ProductMaster, WorkSession, WorkerComparison } from '@/types';

export function compareWorkers(sessions: WorkSession[]): WorkerComparison[] {
  const map = new Map<string, WorkerComparison>();
  for (const session of sessions) {
    const current = map.get(session.userId) ?? {
      userId: session.userId,
      workerName: session.workerName,
      sessions: 0,
      totalQuantity: 0,
      totalDurationSec: 0,
      unitsPerHour: 0
    };
    current.sessions += 1;
    current.totalQuantity += session.quantity;
    current.totalDurationSec += session.durationSec;
    current.unitsPerHour = current.totalDurationSec > 0
      ? current.totalQuantity / (current.totalDurationSec / 3600)
      : 0;
    map.set(session.userId, current);
  }
  return [...map.values()].sort((a, b) => b.unitsPerHour - a.unitsPerHour);
}

export function buildProductMaster(sessions: WorkSession[]): ProductMaster[] {
  const grouped = new Map<string, ProductMaster>();
  for (const session of sessions) {
    const key = `${session.productCode}::${session.productName}`;
    const current = grouped.get(key) ?? {
      productCode: session.productCode,
      productName: session.productName,
      sessions: 0,
      totalQuantity: 0,
      totalDurationSec: 0,
      averageDurationSec: 0,
      secondsPerUnit: 0,
      unitsPerHour: 0
    };
    current.sessions += 1;
    current.totalQuantity += session.quantity;
    current.totalDurationSec += session.durationSec;
    current.averageDurationSec = current.totalDurationSec / current.sessions;
    current.secondsPerUnit = current.totalQuantity > 0
      ? current.totalDurationSec / current.totalQuantity
      : 0;
    current.unitsPerHour = current.totalDurationSec > 0
      ? current.totalQuantity / (current.totalDurationSec / 3600)
      : 0;
    grouped.set(key, current);
  }
  return [...grouped.values()].sort((a, b) => b.sessions - a.sessions);
}
