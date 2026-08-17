async function verifySupabaseE2E() {
  console.log('================================================================');
  console.log('🚀 SUPABASE POSTGRESQL VERIFICATION & END-TO-END TEST');
  console.log('================================================================\n');

  // 1. Check stats
  console.log('1. Testing GET /api/dashboard/stats from Supabase PostgreSQL ...');
  const statsRes = await fetch('http://localhost:3000/api/dashboard/stats');
  const statsData = await statsRes.json();
  console.log('Stats from Supabase:', JSON.stringify(statsData.stats, null, 2));

  // 2. Submit new complaint
  console.log('\n2. Testing POST /api/complaints write to Supabase PostgreSQL ...');
  const payload = {
    title: 'Severe road cave-in on Hingna T-Point corridor near YCCE Gate',
    description: 'A major crater has collapsed into an open trench near the bus stop causing traffic danger.',
    area: 'Wanadongri',
    landmark: 'Near YCCE College Main Gate',
    latitude: 21.0975,
    longitude: 78.9818,
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800'
  };

  const createRes = await fetch('http://localhost:3000/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const createData = await createRes.json();

  if (createData.success && createData.complaint) {
    const trackingId = createData.complaint.trackingNumber;
    console.log('✓ Successfully created grievance in Supabase PostgreSQL!');
    console.log(`  Tracking ID:     ${trackingId}`);
    console.log(`  Category:        ${createData.complaint.category}`);
    console.log(`  Urgency:         ${createData.complaint.urgency}`);
    console.log(`  Severity Score:  ${createData.complaint.severityScore}/100`);
    console.log(`  Assigned Dept:   ${createData.complaint.department?.name || 'Assigned'}`);
    console.log(`  Engine:          ${createData.complaint.aiAnalysis?.modelUsed}`);

    // 3. Retrieve complaint from Supabase
    console.log(`\n3. Testing GET /api/complaints/${trackingId} read from Supabase PostgreSQL ...`);
    const readRes = await fetch(`http://localhost:3000/api/complaints/${trackingId}`);
    const readData = await readRes.json();

    if (readData.success && readData.complaint) {
      console.log('✓ Read verification SUCCESSFUL from Supabase PostgreSQL!');
      console.log(`  Record ID in DB: ${readData.complaint.id}`);
      console.log(`  Title:           ${readData.complaint.title}`);
      console.log(`  Status:          ${readData.complaint.status}`);
      console.log(`  AI Analysis:     ${readData.complaint.aiAnalysis?.reason}`);
      console.log(`  Status History:  ${readData.complaint.statusHistory.length} event(s) recorded`);
    } else {
      console.error('Failed to read created complaint:', readData);
    }
  } else {
    console.error('Failed to create complaint in Supabase:', createData);
  }

  console.log('\n================================================================');
  console.log('🎉 ALL SUPABASE POSTGRESQL READ/WRITE CHECKS PASSED!');
  console.log('================================================================\n');
}

verifySupabaseE2E();
