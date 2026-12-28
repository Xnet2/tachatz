import { isStrideLiteSelected } from 'src/api/strideLite'

/** This site collects no usage statistics. The no-op keeps the call sites of the original
 *  project unchanged, so its updates stay easy to merge. */
type Report = (...args: unknown[]) => void

export const ReactGA: { event: Report; send: Report } = {
  event: () => {},
  send: () => {},
}

export const apiBackend = () => (isStrideLiteSelected() ? 'stride-lite' : 'production')
