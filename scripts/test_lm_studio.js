async function testLMStudio() {
  try {
    console.log('1. Testing models endpoint at http://127.0.0.1:1234/v1/models ...');
    const modelsRes = await fetch('http://127.0.0.1:1234/v1/models');
    const modelsData = await modelsRes.json();
    console.log('Available Models:', JSON.stringify(modelsData, null, 2));

    console.log('\n2. Testing chat completion with model qwen/qwen3-4b-2507 ...');
    const chatRes = await fetch('http://127.0.0.1:1234/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen/qwen3-4b-2507',
        messages: [
          { role: 'system', content: 'You are Nagpur Smart Civic-Pulse AI. Respond ONLY with valid JSON.' },
          { role: 'user', content: 'Classify this issue: Title: Deep pothole on Medical Square road. Description: Large road cavity causing vehicles to swerve dangerously.' }
        ],
        temperature: 0.2,
        max_tokens: 300
      })
    });
    const chatData = await chatRes.json();
    console.log('Chat completion response:', JSON.stringify(chatData, null, 2));
  } catch (err) {
    console.error('Error connecting to LM Studio:', err);
  }
}

testLMStudio();
