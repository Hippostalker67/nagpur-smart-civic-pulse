async function simulateBrowserReportFlow() {
  console.log('--- Simulating Exact Browser Flow from /report ---');

  // Step 1: Upload an image file (simulate mobile photo upload)
  console.log('\n1. Uploading image via FormData to /api/upload ...');
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  const fileContent = 'dummy-image-binary-bytes';
  const formDataBody = 
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="camera_photo.jpg"\r\n` +
    `Content-Type: image/jpeg\r\n\r\n` +
    `${fileContent}\r\n` +
    `--${boundary}--\r\n`;

  const uploadRes = await fetch('http://localhost:3000/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`
    },
    body: formDataBody
  });

  const uploadData = await uploadRes.json();
  console.log('Upload Result:', uploadRes.status, uploadData);
  const uploadedUrl = uploadData.file?.url;

  // Step 2: Check duplicate
  console.log('\n2. Checking duplicate near Wanadongri ...');
  const dupRes = await fetch('http://localhost:3000/api/complaints/check-duplicate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      latitude: 21.0975,
      longitude: 78.9818,
      radiusMeters: 300
    })
  });
  const dupData = await dupRes.json();
  console.log('Duplicate check status:', dupRes.status, dupData.hasDuplicate ? `Found ${dupData.duplicates?.length} duplicates` : 'No duplicates');

  // Step 3: Submit complaint
  console.log('\n3. Submitting complaint to /api/complaints ...');
  const submitPayload = {
    title: 'Major overflowing sewer line near YCCE Wanadongri Main Gate',
    description: 'Dirty contaminated drain water overflowing onto the public road near Wanadongri bus stop creating a severe health hazard.',
    area: 'Wanadongri',
    wardNumber: 'Ward 12 (Wanadongri Nagar Parishad)',
    landmark: 'Near YCCE Campus Gate',
    latitude: 21.0975,
    longitude: 78.9818,
    imageUrl: uploadedUrl || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800'
  };

  const startTime = Date.now();
  const submitRes = await fetch('http://localhost:3000/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submitPayload)
  });

  const duration = Date.now() - startTime;
  const submitData = await submitRes.json();
  console.log(`Submission Response (${submitRes.status}) in ${duration}ms:`, JSON.stringify(submitData, null, 2));

  // Step 4: Test submission with raw base64 dataUrl (if upload wasn't used or failed)
  console.log('\n4. Submitting complaint with raw base64 dataUrl as imageUrl ...');
  const base64Payload = {
    title: 'Broken streetlight on Sitabuldi Main Road causing dark spot',
    description: 'The main sodium vapor lamp on the corner of Sitabuldi market has been off for 4 nights causing safety issues.',
    area: 'Sitabuldi',
    landmark: 'Near Variety Square',
    latitude: 21.1458,
    longitude: 79.0882,
    imageUrl: 'data:image/jpeg;base64,' + Buffer.from('small-test-image').toString('base64')
  };

  const b64Res = await fetch('http://localhost:3000/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(base64Payload)
  });
  const b64Data = await b64Res.json();
  console.log(`Base64 submission response (${b64Res.status}):`, JSON.stringify(b64Data, null, 2));
}

simulateBrowserReportFlow();
