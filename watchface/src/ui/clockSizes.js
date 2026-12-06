// Where the clocks are, per layout — used by the normal and the always-on clocks, so the time
// doesn't move when the watch wakes up (and by tools/gen-assets.mjs for the digit images).
// left/top/size: the CSS box (line-height 0.9). left centres a 24-hour time ("21:13": four digit
// slots and the colon) on the screen; the widest, "23:58", stays clear of the 3 o'clock numeral.
// ampm: AM/PM's right edge and top — above the minutes, clear of the date row.
import { W } from './theme.js'
import { slotWidth, colonWidth } from './clockSlots.js'

const centred = (size) => Math.round((W - 4 * slotWidth('digits', size) - colonWidth('digits', size)) / 2)

export const CLOCK = {
  clear: { left: centred(156), top: 120, size: 156, ampm: { right: 350, top: 112 } },
  next: { left: centred(148), top: 82, size: 148, ampm: { right: 350, top: 72 } },
}
export const CLOCK_SIZES = [CLOCK.clear.size, CLOCK.next.size]
export const AMPM_SIZE = 24

// The Today card's small clock (line-height 1.2)
export const SMALL_CLOCK = { left: 40, top: 42, size: 26 }
