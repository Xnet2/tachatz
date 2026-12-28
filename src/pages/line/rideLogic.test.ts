import { passTimes, rideStatus } from './rideLogic'

const MIN = 60_000

describe('rideStatus', () => {
  it('tells a missed ride from one that is still ahead', () => {
    expect(rideStatus(0, 5, 100 * MIN)).toBe('done')
    expect(rideStatus(undefined, 5, 100 * MIN)).toBe('done')
    expect(rideStatus(0, undefined, 100 * MIN)).toBe('missed')
    expect(rideStatus(90 * MIN, undefined, 100 * MIN)).toBe('pending')
    expect(rideStatus(200 * MIN, undefined, 100 * MIN)).toBe('pending')
  })
})

describe('passTimes', () => {
  const ping = (lat: number, minute: number) => ({ lat, lon: 35, time: minute * MIN })
  const stop = (lat: number, minute: number) => ({ lat, lon: 35, planned: minute * MIN })

  it('interpolates between the pings on both sides of a stop', () => {
    const times = passTimes([stop(32, 0), stop(32.005, 1)], [ping(32, 0), ping(32.01, 2)])
    expect(times[1]).toBeCloseTo(1 * MIN, -2)
  })

  it('leaves out a stop the bus was never near', () => {
    expect(passTimes([stop(31, 0)], [ping(32, 0), ping(32.01, 2)])).toEqual([undefined])
  })

  it('takes the later pass for a stop that is visited again on the way back', () => {
    const pings = [ping(32, 0), ping(32.01, 2), ping(32.02, 4), ping(32.01, 6), ping(32, 8)]
    const times = passTimes([stop(32, 0), stop(32.02, 4), stop(32.01, 6)], pings)
    expect(times[2]).toBeCloseTo(6 * MIN, -2)
  })
})
