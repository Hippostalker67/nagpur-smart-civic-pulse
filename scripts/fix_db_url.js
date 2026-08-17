const fs = require('fs');
const path = require('path');

function checkAndEncodeUrl() {
  const envPath = path.join(__dirname, '..', '.env');
  const envContent = fs.readFileSync(envPath, 'utf8');

  const match = envContent.match(/DATABASE_URL=["']?(postgresql:\/\/[^"'\r\n]+)["']?/);
  if (!match) {
    console.log('No postgresql DATABASE_URL found in .env');
    return;
  }

  const rawUrl = match[1];

  // A standard postgresql URL is: postgresql://[user]:[password]@[host]:[port]/[database]
  // If the password contains '@', the first '@' before the actual hostname causes URI parsing breakdown.
  const prefix = 'postgresql://';
  if (!rawUrl.startsWith(prefix)) return;

  const rest = rawUrl.substring(prefix.length);
  // Find the last '@' which precedes the host (db.iirffrqywloubauxtqoo.supabase.co...)
  const lastAtIdx = rest.lastIndexOf('@');
  if (lastAtIdx === -1) {
    console.log('Malformed URL: no @ found');
    return;
  }

  const userPassPart = rest.substring(0, lastAtIdx);
  const hostDbPart = rest.substring(lastAtIdx + 1);

  const colonIdx = userPassPart.indexOf(':');
  if (colonIdx === -1) {
    console.log('Malformed URL: no user:pass separator found');
    return;
  }

  const user = userPassPart.substring(0, colonIdx);
  const pass = userPassPart.substring(colonIdx + 1);

  // URL-encode the password component safely
  const encodedPass = encodeURIComponent(decodeURIComponent(pass));
  const newUrl = `${prefix}${user}:${encodedPass}@${hostDbPart}`;

  if (newUrl !== rawUrl) {
    console.log('Password contained unencoded special characters. Updating .env with URL-encoded password ...');
    const updatedEnv = envContent.replace(rawUrl, newUrl);
    fs.writeFileSync(envPath, updatedEnv, 'utf8');
    console.log('Updated .env safely without exposing credentials.');
  } else {
    console.log('URL format is already encoded. Checking connection host:', hostDbPart.split('/')[0]);
  }
}

checkAndEncodeUrl();
