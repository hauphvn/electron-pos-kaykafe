import { app } from 'electron'
import { join } from 'path'
import BetterSqllite3 ,{Database} from 'better-sqlite3'

const dbPath = app.isPackaged ? join(app.getPath('userData'), 'offline_db.db') : 'offline_db.db'

export const db: Database = new BetterSqllite3(dbPath)

export function initDatabase(): void {
  db.exec(`
create table if not exists offline_orders
(
  id TEXT PRIMARY KEY,
  cart_json TEXT,
  total_amount INTEGER,
  created_at TEXT
)`)
}
