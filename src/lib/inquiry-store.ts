import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import type { Inquiry } from './inquiries';

export function openInbox() {
  // Never substitute a temporary serverless filesystem for the owner's inbox.
  if (process.env.VERCEL) throw new Error('SQLite requires a persistent server');
  const file = process.env.CONTACT_DB_PATH
    ? resolve(process.env.CONTACT_DB_PATH)
    : join(homedir(), '.aryan-portfolio', 'inquiries.sqlite');
  mkdirSync(dirname(file), {recursive:true, mode:0o700});
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      inquiry TEXT NOT NULL, message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0, attempted_at TEXT,
      provider_id TEXT, error_code TEXT
    )`);
  return db;
}

// An atomic claim prevents double clicks and concurrent requests on the same file.
// A crashed process leaves a short lease. Resend also deduplicates by inquiry ID.
export function claimInquiry(entry: Inquiry) {
  const db=openInbox();
  try {
    const {id,name,email,inquiry,message}=entry;
    db.prepare('INSERT OR IGNORE INTO inquiries(id,name,email,inquiry,message) VALUES(?,?,?,?,?)')
      .run(id,name,email,inquiry,message);
    const row=db.prepare('SELECT * FROM inquiries WHERE id=?').get(id)!;
    if(row.name!==name||row.email!==email||row.inquiry!==inquiry||row.message!==message) return 'conflict';
    if(row.status==='accepted') return 'accepted';
    const result=db.prepare(`UPDATE inquiries SET status='sending', attempts=attempts+1,
      attempted_at=CURRENT_TIMESTAMP, error_code=NULL WHERE id=? AND
      (status IN ('pending','failed') OR (status='sending' AND attempted_at<datetime('now','-60 seconds')))`).run(id);
    return result.changes ? 'claimed' : 'busy';
  } finally { db.close(); }
}

export function finishInquiry(id:string, providerId:string|null, errorCode:string|null) {
  const db=openInbox();
  try {
    db.prepare(`UPDATE inquiries SET status=?,provider_id=?,error_code=? WHERE id=? AND status='sending'`)
      .run(providerId?'accepted':'failed',providerId,errorCode,id);
  } finally { db.close(); }
}
