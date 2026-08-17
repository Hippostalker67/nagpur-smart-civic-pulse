const { execSync } = require('child_process');
const fs = require('fs');

const candidates = [
  'git',
  'C:\\Program Files\\Git\\cmd\\git.exe',
  'C:\\Program Files\\Git\\bin\\git.exe',
  'C:\\Program Files (x86)\\Git\\cmd\\git.exe',
  'C:\\Users\\nirwa\\AppData\\Local\\Programs\\Git\\cmd\\git.exe',
  'C:\\Users\\nirwa\\AppData\\Local\\Programs\\Git\\bin\\git.exe',
  'C:\\ProgramData\\chocolatey\\bin\\git.exe',
  'C:\\tools\\git\\cmd\\git.exe'
];

let found = null;
for (const c of candidates) {
  try {
    const out = execSync(`"${c}" --version`, { stdio: 'pipe' }).toString().trim();
    console.log(`FOUND_GIT: ${c} (${out})`);
    found = c;
    break;
  } catch (e) {}
}

if (!found) {
  console.log('NO_GIT_FOUND_IN_STANDARD_LOCATIONS');
}
