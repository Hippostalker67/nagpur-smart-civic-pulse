const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');

const match = envContent.match(/DATABASE_URL=["']?(postgresql:\/\/[^"'\r\n]+)["']?/);
if (!match) {
  console.log('No DATABASE_URL in .env');
  process.exit(1);
}

const rawUrl = match[1];
const projectRef = 'iirffrqywloubauxtqoo';

const atIdx = rawUrl.lastIndexOf('@');
const colonIdx = rawUrl.indexOf(':', 'postgresql://'.length);
const pass = rawUrl.substring(colonIdx + 1, atIdx);

const regions = [
  'ap-south-1',     // Mumbai
  'ap-southeast-1', // Singapore
  'us-east-1',      // N. Virginia
  'eu-central-1',   // Frankfurt
  'us-west-1',      // California
  'eu-west-1',      // Ireland
  'ap-northeast-1', // Tokyo
  'us-east-2'       // Ohio
];

async function testRegions() {
  const { Client } = require('pg');

  for (const reg of regions) {
    const host = `aws-0-${reg}.pooler.supabase.com`;
    const user = `postgres.${projectRef}`;

    const client = new Client({
      user,
      password: decodeURIComponent(pass),
      host,
      port: 5432,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 4000
    });

    try {
      await client.connect();
      const res = await client.query('SELECT current_database(), version();');
      console.log(`\n🎉 SUCCESS! Connected to Supabase PostgreSQL in region: ${reg}`);
      console.log(`Database name: ${res.rows[0].current_database}`);
      await client.end();

      // Update .env with working pooler connection string for Prisma
      const poolerUrl = `postgresql://${user}:${pass}@${host}:5432/postgres?sslmode=require`;
      const updatedEnv = envContent.replace(rawUrl, poolerUrl);
      fs.writeFileSync(envPath, updatedEnv, 'utf8');
      console.log(`Updated .env with verified Supabase pooler URL for region [${reg}].`);
      return reg;
    } catch (err) {
      console.log(`  ✗ ${reg}: ${err.message}`);
      try { await client.end(); } catch {}
    }
  }
}

testRegions();
