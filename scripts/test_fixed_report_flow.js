async function testFixedReportFlow() {
  console.log('================================================================');
  console.log('🧪 VERIFYING FIXED /report FLOW WITH SUPABASE POSTGRESQL + LM STUDIO');
  console.log('================================================================\n');

  // Test 1: Submit with an old SQLite JWT cookie (the exact condition that caused P2003 error)
  console.log('1. Submitting complaint with simulated stale SQLite auth token cookie ...');
  const staleToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1ZTRhMzQ5Ni0zZDMyLTQ5YWMtYWQ4OC0yMGM5MDc3ZDA4YWQiLCJlbWFpbCI6ImNpdGl6ZW5AbmFncHVyLmluIiwicm9sZSI6IkNJVElaRU4iLCJpYXQiOjE3ODY5NjcyNDZ9.fake';

  const payload = {
    title: 'Hazardous exposed electric wire near Sitabuldi Metro Station',
    description: 'A heavy 440V distribution cable is hanging loose above the pedestrian walkway near Variety Square Sitabuldi.',
    area: 'Sitabuldi',
    landmark: 'Variety Square, Near Metro Gate 1',
    latitude: 21.1458,
    longitude: 79.0882,
    imageUrl: 'data:image/jpeg;base64,' + Buffer.from('test-camera-photo').toString('base64')
  };

  const startTime = Date.now();
  const res = await fetch('http://localhost:3000/api/complaints', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `auth_token=${staleToken}`
    },
    body: JSON.stringify(payload)
  });

  const durationMs = Date.now() - startTime;
  const data = await res.json();

  console.log(`Response received in ${durationMs}ms (Status: ${res.status}):`);
  console.log(JSON.stringify(data, null, 2));

  if (res.status === 200 && data.success && data.complaint) {
    console.log('\n================================================================');
    console.log('🎉 VERIFICATION CONFIRMATION:');
    console.log('----------------------------------------------------------------');
    console.log('✓ Tracking Number:      ', data.complaint.trackingNumber);
    console.log('✓ AI Model Used:        ', data.aiAnalysis.modelUsed);
    console.log('✓ Assigned Category:    ', data.aiAnalysis.category);
    console.log('✓ Assigned Urgency:     ', data.aiAnalysis.urgency);
    console.log('✓ Severity Rating:      ', data.aiAnalysis.severityScore, '/ 100');
    console.log('✓ Assigned Department:  ', data.aiAnalysis.departmentSuggested || data.complaint.department?.name);
    console.log('✓ AI Reasoning:         ', data.aiAnalysis.reason);
    console.log('✓ Saved Image URL:      ', data.complaint.images[0]?.url);
    console.log('✓ Database Record ID:   ', data.complaint.id);
    console.log('================================================================\n');

    // Test 2: Track complaint
    console.log(`2. Tracking complaint via GET /api/complaints/${data.complaint.trackingNumber} ...`);
    const trackRes = await fetch(`http://localhost:3000/api/complaints/${data.complaint.trackingNumber}`);
    const trackData = await trackRes.json();
    console.log('✓ Track response status:', trackRes.status, '| Current Status:', trackData.complaint?.status);

    // Test 3: Verify Map
    console.log('3. Checking Map API /api/map/complaints ...');
    const mapRes = await fetch('http://localhost:3000/api/map/complaints');
    const mapData = await mapRes.json();
    const pin = mapData.complaints.find(c => c.trackingNumber === data.complaint.trackingNumber);
    console.log('✓ Pin appears on map:', !!pin, pin ? `(Lat: ${pin.latitude}, Lng: ${pin.longitude})` : '');
  } else {
    console.error('FAILED:', data);
  }
}

testFixedReportFlow();
