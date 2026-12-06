// The date: "Fri 23 Oct" top left (clock layouts), or "Fri 23" top right (the Today card, as on the
// Agenda board), on the small clock's baseline.
import ui from '@zos/ui'
import { F } from '../ui/theme.js'
import { cssTop } from '../ui/widgets.js'
import { SMALL_CLOCK } from '../ui/clockSizes.js'
import { formatDate, formatShortDate } from '../data/agenda.js'

export function createDate(screen, color) {
  const label = screen.text({ x: 40, y: cssTop(40, 20, 1.2), w: 250, text_size: 20, font: F.semibold, color })
  return {
    render({ now }) {
      label.setText(formatDate(now.weekDay, now.day, now.month))
    },
    setVisible: (on) => label.show(on),
  }
}

// Right edge at x 350, like the battery; same baseline as the small clock (Barlow: baseline at top + size)
const SHORT = { right: 350, w: 90, size: 18 }

export function createShortDate(screen, color) {
  const top = SMALL_CLOCK.top + SMALL_CLOCK.size - SHORT.size
  const label = screen.text({
    x: SHORT.right - SHORT.w, y: cssTop(top, SHORT.size, 1.2), w: SHORT.w, text_size: SHORT.size,
    font: F.semibold, color, align_h: ui.align.RIGHT,
  })
  return {
    render({ now }) {
      label.setText(formatShortDate(now.weekDay, now.day))
    },
    setVisible: (on) => label.show(on),
  }
}
