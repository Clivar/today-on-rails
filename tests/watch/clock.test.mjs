// The clock's digits sit in fixed-width slots (so the system-drawn always-on clock matches).
// Every digit's text box must be wider than the digit itself, or the watch stops centring it and the
// digit slides sideways (seen with "0" and "4").
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { METRICS } from '../../watchface/src/ui/metrics.js'
import { slotLayout, glyphBox } from '../../watchface/src/ui/clockSlots.js'
import { CLOCK, SMALL_CLOCK } from '../../watchface/src/ui/clockSizes.js'
import { railPoint, INNER } from '../../watchface/src/ui/railGeometry.js'
import { W } from '../../watchface/src/ui/theme.js'

const clocks = [
  ['clear', 'digits', CLOCK.clear.size],
  ['next', 'digits', CLOCK.next.size],
  ['Today card', 'semibold', SMALL_CLOCK.size],
]

for (const [name, font, size] of clocks) {
  test(`${name} clock: every digit fits its box, centred on its slot`, () => {
    for (const s of slotLayout('01:23 45:67 89', font, size, 0).filter((s) => /\d/.test(s.ch))) {
      const box = glyphBox(s, size)
      const glyph = METRICS[font].widths[s.ch] * size
      assert.ok(box.w > glyph + 2, `"${s.ch}" (${glyph.toFixed(1)} px) needs a wider box than ${box.w} px`)
      assert.equal(box.x + box.w / 2, s.x + s.w / 2, `"${s.ch}" box is not centred on its slot`)
    }
  })
}

for (const name of ['clear', 'next']) {
  const { size, left } = CLOCK[name]
  const slots = slotLayout('23:58', 'digits', size, left)
  const end = slots[slots.length - 1].x + slots[slots.length - 1].w

  test(`${name} clock: a 24-hour time is centred on the screen`, () => {
    assert.ok(Math.abs((left + end) / 2 - W / 2) <= 0.5, `spans ${left}–${end}`)
  })

  test(`${name} clock: the widest 24-hour time ends before the 3 o'clock numeral`, () => {
    // The numeral "3" is centred on the inner ring (components/rail.js numeral); keep 3 px from its left edge
    const numeralLeft = railPoint(3, INNER)[0] - (METRICS.bold.widths['3'] * 15) / 2
    assert.ok(end <= numeralLeft - 3, `ends at ${end}, numeral starts at ${numeralLeft.toFixed(1)}`)
  })
}
