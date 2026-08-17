const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function findGit() {
  const searchDirs = [
    'C:\\Users\\nirwa\\AppData\\Local\\GitHubDesktop',
    'C:\\Users\\nirwa\\AppData\\Local\\Programs',
    'C:\\Users\\nirwa\\AppData\\Roaming',
    'C:\\Program Files\\Microsoft VS Code',
    'C:\\Users\\nirwa\\AppData\\Local\\Programs\\Microsoft VS Code',
    'C:\\Program Files',
    'C:\\Program Files (x86)'
  ];

  for (const base of searchDirs) {
    if (!fs.existsSync(base)) continue;
    try {
      searchRecursive(base, 0, 3);
    } catch {}
  }
}

function searchRecursive(dir, depth, maxDepth) {
  if (depth > maxDepth) return;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const fullPath = path.join(dir, ent.name);
      if (ent.isFile() && ent.name.toLowerCase() === 'git.exe') {
        try {
          const ver = execSync(`"${fullPath}" --version`, { stdio: 'pipe' }).toString().trim();
          console.log(`FOUND_GIT_EXE: ${fullPath} (${ver})`);
          return;
        } catch {}
      } else if (ent.isDirectory() && !ent.name.startsWith('$') && ent.name !== 'node_modules' && ent.name !== '.git') {
        searchRecursive(fullPath, depth + 1, maxDepth);
      }
    }
  } catch {}
}

findGit();
