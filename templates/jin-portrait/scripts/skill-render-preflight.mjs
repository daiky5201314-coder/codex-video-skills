import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {checkJin} from './check-jin-style.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const plan = JSON.parse(fs.readFileSync(new URL('../plan/plan.json', import.meta.url), 'utf8'))
checkJin(plan, root)
