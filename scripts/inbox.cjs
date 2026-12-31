// Read-only owner tool. There is deliberately no public endpoint for listing mail.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { DatabaseSync } = require('node:sqlite');
require('@next/env').loadEnvConfig(process.cwd());

const file = process.env.CONTACT_DB_PATH
  ? path.resolve(process.env.CONTACT_DB_PATH)
  : path.join(os.homedir(), '.aryan-portfolio', 'inquiries.sqlite');
const ref = process.argv[2]?.replace(/^AA-/i, '').toLowerCase();

if (ref !== undefined && !/^[a-f0-9]{8}$/.test(ref)) {
  console.error('Use npm run inbox or npm run inbox -- AA-12345678');
  process.exitCode = 1;
} else if (!fs.existsSync(file)) {
  console.log('No local inbox yet. The first valid inquiry creates it.');
} else {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const fields = "created_at AS utc, 'AA-' || upper(substr(id,1,8)) AS reference, inquiry, status, attempts, error_code";
    if (ref) {
      const rows = db.prepare('SELECT ' + fields + ', name, email, message FROM inquiries WHERE substr(id,1,8)=?').all(ref);
      if (!rows.length) console.log('No matching inquiry.');
      for (const row of rows) console.log(JSON.stringify(row, null, 2));
    } else {
      console.table(db.prepare('SELECT ' + fields + ' FROM inquiries ORDER BY created_at DESC, rowid DESC').all());
    }
  } finally {
    db.close();
  }
}
