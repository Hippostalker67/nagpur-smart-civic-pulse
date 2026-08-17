async function testLiveComplaint() {
  console.log('================================================================');
  console.log('🧪 Testing Live Grievance Submission with LM Studio (Qwen3-4B)');
  console.log('================================================================\n');

  const complaintPayload = {
    title: 'Severe road cave-in and asphalt subsidence near Hingna T-Point Wanadongri',
    description: 'A major section of the asphalt has collapsed into a 4-foot trench near the Wanadongri intersection. Two-wheelers and auto-rickshaws are at severe risk of fatal accidents at night.',
    area: 'Wanadongri',
    landmark: 'Near Hingna T-Point & YCCE College Road',
    latitude: 21.0975,
    longitude: 78.9818,
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800'
  };

  console.log('1. Submitting civic complaint payload to http://localhost:3000/api/complaints ...');
  console.log('Payload:', JSON.stringify(complaintPayload, null, 2));

  const startTime = Date.now();
  const res = await fetch('http://localhost:3000/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaintPayload)
  });

  const durationMs = Date.now() - startTime;
  const data = await res.json();

  console.log(`\n2. Response received in ${durationMs}ms (HTTP Status: ${res.status}):`);
  console.log(JSON.stringify(data, null, 2));

  if (data.success && data.complaint) {
    const ai = data.aiAnalysis || data.complaint.aiAnalysis;
    console.log('\n================================================================');
    console.log('📋 VERIFICATION BREAKDOWN:');
    console.log('----------------------------------------------------------------');
    console.log('Tracking Number:      ', data.complaint.trackingNumber);
    console.log('AI Model Used:        ', ai.modelUsed);
    console.log('Classification Engine:', ai.modelUsed.includes('lm-studio') ? '✅ LIVE LM STUDIO QWEN3-4B MODEL' : '⚠️ FALLBACK HEURISTIC');
    console.log('Classified Category:  ', ai.category);
    console.log('Assigned Urgency:     ', ai.urgency);
    console.log('Calculated Severity:  ', ai.severityScore, '/ 100');
    console.log('Assigned Department:  ', ai.departmentSuggested || ai.department);
    console.log('AI Reasoning:         ', ai.reason);
    console.log('Database Record ID:   ', data.complaint.id);
    console.log('Raw LLM Response:     ', ai.rawResponse || 'N/A');
    console.log('================================================================\n');

    // Fetch tracking view to verify database persistence
    console.log('3. Verifying database persistence via GET /api/complaints/' + data.complaint.trackingNumber + ' ...');
    const trackRes = await fetch('http://localhost:3000/api/complaints/' + data.complaint.trackingNumber);
    const trackData = await trackRes.json();
    console.log('Persistence Check: Status =', trackData.complaint?.status, '| AI Model =', trackData.complaint?.aiAnalysis?.modelUsed);
  } else {
    console.error('Submission failed:', data);
  }
}

testLiveComplaint();
