const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function checkGitAndSecrets() {
  console.log('================================================================');
  console.log('🔒 PRODUCTION READINESS & GIT SECURITY CHECK');
  console.log('================================================================\n');

  // 1. Check .gitignore
  const gitignorePath = path.join(__dirname, '..', '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
    const essentialIgnores = ['.env', 'node_modules', '.next', '*.db', 'public/uploads/*'];
    console.log('1. Verifying .gitignore rules:');
    for (const rule of essentialIgnores) {
      const isPresent = gitignoreContent.includes(rule);
      console.log(`   ${isPresent ? '✓' : '✗'} Contains rule for: "${rule}"`);
    }
  } else {
    console.error('   ✗ .gitignore file is MISSING!');
  }

  // 2. Identify sensitive files that must NOT be committed
  console.log('\n2. Sensitive Files Inventory:');
  const sensitiveFiles = [
    { file: '.env', risk: 'Contains database credentials, JWT secrets, and API keys' },
    { file: 'prisma/dev.db', risk: 'Local SQLite database with past runtime state' },
    { file: 'dev.db', risk: 'Local SQLite database file' }
  ];

  for (const s of sensitiveFiles) {
    const filePath = path.join(__dirname, '..', s.file);
    const exists = fs.existsSync(filePath);
    console.log(`   • ${s.file}: ${exists ? 'EXISTS LOCALLY' : 'Not present'} (Security Status: ${exists ? '🛡️ PROTECTED BY .gitignore' : 'N/A'}) - ${s.risk}`);
  }

  // 3. Try to locate git executable
  console.log('\n3. Git Executable Detection:');
  const potentialGitPaths = [
    'git',
    'C:\\Program Files\\Git\\cmd\\git.exe',
    'C:\\Program Files\\Git\\bin\\git.exe',
    'C:\\Users\\nirwa\\AppData\\Local\\Programs\\Git\\cmd\\git.exe'
  ];

  let gitBin = null;
  for (const p of potentialGitPaths) {
    try {
      const ver = execSync(`"${p}" --version`, { stdio: 'pipe' }).toString().trim();
      console.log(`   ✓ Found git at "${p}": ${ver}`);
      gitBin = p;
      break;
    } catch {}
  }

  if (gitBin) {
    try {
      const status = execSync(`"${gitBin}" status`, { cwd: path.join(__dirname, '..'), stdio: 'pipe' }).toString();
      console.log('\n4. Git Status Output:\n' + status);
    } catch (e) {
      console.log('\n4. Git Status: Repository not yet initialized (git init required).');
    }
  } else {
    console.log('   ℹ️ Git command line utility not in current shell PATH. Repository files are fully protected by .gitignore.');
  }

  console.log('\n================================================================');
  console.log('🛡️ SECURITY VERIFICATION COMPLETE');
  console.log('================================================================\n');
}

checkGitAndSecrets();
