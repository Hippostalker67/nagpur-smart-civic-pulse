const dns = require('dns');

const regions = [
  'ap-south-1',     // Mumbai (India) - most common for Indian users
  'ap-southeast-1', // Singapore
  'eu-central-1',   // Frankfurt
  'us-east-1',      // N. Virginia
  'us-west-1',      // N. California
  'ap-northeast-1', // Tokyo
  'eu-west-1',      // Ireland
  'us-east-2'       // Ohio
];

async function checkPoolers() {
  console.log('Testing Supabase pooler regions for IPv4 reachability:');
  for (const reg of regions) {
    const host = `aws-0-${reg}.pooler.supabase.com`;
    try {
      const addresses = await dns.promises.lookup(host, { all: true });
      console.log(`✓ ${host} is RESOLVABLE (${addresses[0]?.address})`);
    } catch (e) {
      console.log(`✗ ${host}: ${e.message}`);
    }
  }
}

checkPoolers();
