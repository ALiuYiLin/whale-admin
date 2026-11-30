import fs from 'node:fs'
import path from 'node:path'

import { bundle } from 'lightningcss'

const entry = path.resolve('src/styles/globals.css')
const outFile = path.resolve('dist/style.css')

const { code } = bundle({
  filename: entry,
  minify: true,
})

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, code)

console.log(`[components] style.css -> ${path.relative(process.cwd(), outFile)} (${(code.length / 1024).toFixed(1)} KB)`)
