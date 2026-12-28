export type RideStatus = 'done' | 'missed' | 'pending'

/** A bus is reported by GPS some minutes after it left, so a departure isn't called missed at once. */
const GRACE_MS = 30 * 60 * 1000

export function rideStatus(planned?: number, actual?: number, now = Date.now()): RideStatus {
  if (actual !== undefined) return 'done'
  return planned !== undefined && planned + GRACE_MS < now ? 'missed' : 'pending'
}

export type Ping = { lat: number; lon: number; time: number }
export type PlannedStop = { lat: number; lon: number; planned: number }

const MAX_DISTANCE_M = 150
const EARLY_MS = 15 * 60 * 1000
const LATE_MS = 90 * 60 * 1000
const M_PER_DEG = 111_320

/** When the bus passed each stop. Pings are about a minute apart, so the time is interpolated
 *  along the segment closest to the stop; a stop the bus was never seen near gets `undefined`. */
export function passTimes(stops: PlannedStop[], pings: Ping[]): (number | undefined)[] {
  let after = -Infinity
  return stops.map((stop, index) => {
    const kx = M_PER_DEG * Math.cos((stop.lat * Math.PI) / 180)
    let best: { time: number; distance: number } | undefined

    for (let i = 1; i < pings.length; i++) {
      const [a, b] = [pings[i - 1], pings[i]]
      const [ax, ay] = [(a.lon - stop.lon) * kx, (a.lat - stop.lat) * M_PER_DEG]
      const [dx, dy] = [(b.lon - a.lon) * kx, (b.lat - a.lat) * M_PER_DEG]
      const length = dx * dx + dy * dy
      const along = length ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / length)) : 1
      const time = a.time + (b.time - a.time) * along
      if (time < after || time < stop.planned - EARLY_MS || time > stop.planned + LATE_MS) continue

      const distance = Math.hypot(ax + dx * along, ay + dy * along)
      if (distance > MAX_DISTANCE_M) {
        // The bus has left its first stop; a round trip will bring it back here later.
        if (index === 0 && best) break
        continue
      }
      // At the first stop the bus waits, so what counts is the last time it was seen there.
      if (!best || distance < best.distance || index === 0) best = { time, distance }
    }

    if (best) after = best.time
    return best?.time
  })
}
