import { Vector3 } from 'three'
import type { EYN } from '../lib/frame'

/** Survey coordinates (east, up, north) to three.js axes. */
export const fromEYN = (p: EYN) => new Vector3(p[0], p[1], -p[2])
