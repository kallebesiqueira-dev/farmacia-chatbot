import qrcode from 'qrcode-generator'

const MARGIN = 4
// The library's own encoding breaks accents.
qrcode.stringToBytes = (text: string) => [...new TextEncoder().encode(text)]

/** An SVG path drawn on the device: the text of the card is never sent to a QR service. */
export function qrPath(value: string): { path: string; size: number } {
  const code = qrcode(0, 'M')
  code.addData(value, 'Byte')
  code.make()
  const count = code.getModuleCount()
  let path = ''
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) if (code.isDark(row, col)) path += `M${col + MARGIN} ${row + MARGIN}h1v1h-1z`
  }
  return { path, size: count + MARGIN * 2 }
}
