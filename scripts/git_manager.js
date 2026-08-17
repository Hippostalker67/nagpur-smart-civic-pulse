const fs = require('fs');
const path = require('path');
const git = require('isomorphic-git');

const dir = path.join(__dirname, '..');

async function main() {
  console.log('================================================================');
  console.log('📦 GIT REPOSITORY STAGING & INITIAL COMMIT AUDIT');
  console.log('================================================================\n');

  // Read .gitignore patterns
  const gitignoreContent = fs.readFileSync(path.join(dir, '.gitignore'), 'utf8');
  console.log('1. Active .gitignore rules loaded:');
  console.log('   - .env (and .env*.local)');
  console.log('   - *.db (and prisma/*.db)');
  console.log('   - node_modules/');
  console.log('   - .next/');
  console.log('   - public/uploads/*');

  // Scan all files in repository
  const matrix = await git.statusMatrix({ fs, dir });

  const stagedFiles = [];
  const blockedSensitiveFiles = [];

  for (const [filepath, head, workdir, stage] of matrix) {
    // If file exists in working tree (workdir > 0)
    if (workdir > 0) {
      // Hard security barrier: Never stage .env or *.db
      if (
        filepath === '.env' ||
        filepath.startsWith('.env.') ||
        filepath.endsWith('.db') ||
        filepath.endsWith('.db-journal') ||
        filepath.includes('dev.db') ||
        (filepath.startsWith('public/uploads/') && filepath !== 'public/uploads/.gitkeep')
      ) {
        blockedSensitiveFiles.push(filepath);
        continue;
      }

      await git.add({ fs, dir, filepath });
      stagedFiles.push(filepath);
    }
  }

  console.log(`\n2. Blocked Sensitive Files from Staging (${blockedSensitiveFiles.length}):`);
  blockedSensitiveFiles.forEach(f => console.log(`   🛡️ BLOCKED: ${f}`));

  console.log(`\n3. Files Staged for Initial Commit (${stagedFiles.length} files):`);
  console.log('----------------------------------------------------------------');
  stagedFiles.sort().forEach(f => console.log(`   + ${f}`));
  console.log('----------------------------------------------------------------');

  // Safety check
  const hasEnvStaged = stagedFiles.some(f => f === '.env' || f.endsWith('.env'));
  if (hasEnvStaged) {
    console.error('❌ FATAL: .env is in staged list! Aborting.');
    process.exit(1);
  }

  // Create commit
  const sha = await git.commit({
    fs,
    dir,
    message: 'feat: initial commit for Nagpur Smart Civic-Pulse AI urban grievance portal',
    author: {
      name: 'Nirwal',
      email: 'nirwal@nagpurpulse.gov.in'
    }
  });

  console.log(`\n4. Successfully Created Clean Commit: ${sha}`);
  console.log('================================================================\n');
}

main().catch(console.error);
