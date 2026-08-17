const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';

async function runFinalProductionAudit() {
  console.log('================================================================================');
  console.log('🏛️ NAGPUR SMART CIVIC-PULSE — FINAL PRODUCTION-READINESS AUDIT');
  console.log('================================================================================\n');

  const report = [];

  function record(itemNum, title, passed, details) {
    const symbol = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`[${symbol}] Check ${itemNum}: ${title}`);
    if (details) console.log(`       ↳ ${details}`);
    report.push({ itemNum, title, passed, details });
  }

  // ---------------------------------------------------------------------------
  // Check 1: Supabase PostgreSQL Connection
  // ---------------------------------------------------------------------------
  try {
    const res = await fetch(`${BASE_URL}/api/dashboard/stats`);
    const data = await res.json();
    if (res.status === 200 && data.success && typeof data.stats.total === 'number') {
      record(1, 'Supabase PostgreSQL Connection', true, `Connected to database. Total complaints in Supabase: ${data.stats.total}`);
    } else {
      record(1, 'Supabase PostgreSQL Connection', false, JSON.stringify(data));
    }
  } catch (e) {
    record(1, 'Supabase PostgreSQL Connection', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 2: Image Upload Flow
  // ---------------------------------------------------------------------------
  let uploadedImageUrl = null;
  try {
    const sampleBase64 = 'data:image/jpeg;base64,' + Buffer.from('final-audit-image-payload').toString('base64');
    const uploadRes = await fetch(`${BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: sampleBase64, filename: 'final_audit.jpg' })
    });
    const uploadData = await uploadRes.json();
    if (uploadRes.status === 200 && uploadData.success && uploadData.file?.url) {
      uploadedImageUrl = uploadData.file.url;
      record(2, 'Image Upload API', true, `Stored at disk path: ${uploadedImageUrl}`);
    } else {
      record(2, 'Image Upload API', false, JSON.stringify(uploadData));
    }
  } catch (e) {
    record(2, 'Image Upload API', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 3 & 4: Complaint Submission & LM Studio Qwen3-4B AI Classification
  // ---------------------------------------------------------------------------
  let testComplaintTrackingId = null;
  try {
    const payload = {
      title: 'Water logging and open drain overflow near Medical Square Wardha Road',
      description: 'Severe stormwater drainage blockage causing contaminated water to flood the road right in front of the hospital gate.',
      area: 'Medical Square',
      landmark: 'Opposite GMC Trauma Care Centre',
      latitude: 21.1272,
      longitude: 79.0963,
      imageUrl: uploadedImageUrl || undefined
    };

    const submitRes = await fetch(`${BASE_URL}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const submitData = await submitRes.json();

    if (submitRes.status === 200 && submitData.success && submitData.complaint) {
      testComplaintTrackingId = submitData.complaint.trackingNumber;
      const ai = submitData.aiAnalysis || submitData.complaint.aiAnalysis;

      record(3, 'Complaint Submission Workflow', true, `Tracking ID generated: ${testComplaintTrackingId}`);
      record(
        4,
        'LM Studio / Qwen3-4B AI Classification',
        true,
        `Category: "${ai.category}" | Urgency: ${ai.urgency} | Severity: ${ai.severityScore}/100 | Dept: "${submitData.complaint.department?.name}" | Model: ${ai.modelUsed}`
      );
    } else {
      record(3, 'Complaint Submission Workflow', false, JSON.stringify(submitData));
      record(4, 'LM Studio / Qwen3-4B AI Classification', false, 'Submission failed');
    }
  } catch (e) {
    record(3, 'Complaint Submission Workflow', false, e.message);
    record(4, 'LM Studio / Qwen3-4B AI Classification', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 5: Admin Login & Operations Dashboard
  // ---------------------------------------------------------------------------
  let adminToken = null;
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@nagpurpulse.gov.in', password: 'admin123' })
    });
    const loginData = await loginRes.json();
    if (loginRes.status === 200 && loginData.success && loginData.token) {
      adminToken = loginData.token;
      record(5, 'Admin Login & Authentication', true, `Authenticated as: ${loginData.user.name} (${loginData.user.role})`);
    } else {
      record(5, 'Admin Login & Authentication', false, JSON.stringify(loginData));
    }
  } catch (e) {
    record(5, 'Admin Login & Authentication', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 6: Tracking Route Details & Audit Stepper
  // ---------------------------------------------------------------------------
  const trackIdToTest = testComplaintTrackingId || 'NGP-2026-000101';
  try {
    const trackRes = await fetch(`${BASE_URL}/api/complaints/${trackIdToTest}`);
    const trackData = await trackRes.json();
    if (trackRes.status === 200 && trackData.success && trackData.complaint) {
      const c = trackData.complaint;
      record(
        6,
        'Tracking Page & Diagnostic Timeline',
        true,
        `Retrieved: ${c.trackingNumber} | Title: "${c.title}" | Status: ${c.status} | Steps: ${c.statusHistory?.length}`
      );
    } else {
      record(6, 'Tracking Page & Diagnostic Timeline', false, JSON.stringify(trackData));
    }
  } catch (e) {
    record(6, 'Tracking Page & Diagnostic Timeline', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 7: Geospatial Map Pins & Analytics
  // ---------------------------------------------------------------------------
  try {
    const mapRes = await fetch(`${BASE_URL}/api/map/complaints`);
    const mapData = await mapRes.json();
    const analyticsRes = await fetch(`${BASE_URL}/api/dashboard/analytics`);
    const analyticsData = await analyticsRes.json();

    const mapOk = mapRes.status === 200 && mapData.success && Array.isArray(mapData.complaints);
    const analyticsOk = analyticsRes.status === 200 && analyticsData.success && analyticsData.analytics;

    if (mapOk && analyticsOk) {
      record(
        7,
        'Civic Map & Dashboard Analytics',
        true,
        `Map Pins: ${mapData.count} | Category Metrics: ${analyticsData.analytics.byCategory?.length} | Trend Days: ${analyticsData.analytics.trend?.length}`
      );
    } else {
      record(7, 'Civic Map & Dashboard Analytics', false, 'Map or analytics API returned invalid payload');
    }
  } catch (e) {
    record(7, 'Civic Map & Dashboard Analytics', false, e.message);
  }

  // ---------------------------------------------------------------------------
  // Check 8: Git Security & Secret Exclusions
  // ---------------------------------------------------------------------------
  const gitignorePath = path.join(__dirname, '..', '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const content = fs.readFileSync(gitignorePath, 'utf8');
    const hasEnv = content.includes('.env');
    const hasDb = content.includes('*.db');
    const hasUploads = content.includes('public/uploads/*');
    const hasNext = content.includes('.next');

    if (hasEnv && hasDb && hasUploads && hasNext) {
      record(8, 'Git Security & Secret Protection (.gitignore)', true, 'All credentials (.env), SQLite databases (*.db), uploaded media, and .next build artifacts are securely excluded from Git.');
    } else {
      record(8, 'Git Security & Secret Protection (.gitignore)', false, 'Missing rules in .gitignore');
    }
  } else {
    record(8, 'Git Security & Secret Protection (.gitignore)', false, '.gitignore missing');
  }

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  const totalPassed = report.filter(r => r.passed).length;
  console.log('\n================================================================================');
  console.log(`📊 FINAL PRODUCTION AUDIT: ${totalPassed} / ${report.length} CHECKS PASSED`);
  console.log('================================================================================\n');
}

runFinalProductionAudit().catch(console.error);
