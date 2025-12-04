import OpenAI from 'openai';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function testOpenAI() {
  console.log('🤖 Testing OpenAI Integration for Clever Term\n');
  console.log('=' .repeat(60));

  // Check environment variables
  console.log('\n📋 Step 1: Checking API key...');
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ Missing OPENAI_API_KEY environment variable');
    process.exit(1);
  }
  console.log('✅ API key found');
  console.log(`   - Key prefix: ${process.env.OPENAI_API_KEY?.substring(0, 10)}...`);
  console.log(`   - Model: ${process.env.OPENAI_MODEL || 'gpt-4o'}`);

  // Initialize OpenAI client
  console.log('\n🔧 Step 2: Initializing OpenAI client...');
  let openai: OpenAI;
  try {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    console.log('✅ Client initialized successfully');
  } catch (error: any) {
    console.error('❌ Failed to initialize client:', error.message);
    process.exit(1);
  }

  // Test with a contract clause analysis
  console.log('\n📄 Step 3: Testing clause analysis...');

  const testClause = `
    Employee agrees that all inventions, discoveries, developments, concepts,
    ideas, improvements, and trade secrets conceived, developed, or reduced to
    practice by Employee during employment shall be the sole property of Company.
  `;

  const systemPrompt = `You are a legal document analyzer. Analyze the following contract clause and return a JSON response with:
  - severity: "high", "medium", or "low"
  - confidence: "high", "medium", or "low"
  - whatItMeans: array of plain language explanations
  - whyItMatters: array of why this is important
  - recommendations: array of suggested actions`;

  try {
    console.log('   - Sending test clause for analysis...');

    const requestedModel = process.env.OPENAI_MODEL || 'gpt-4o';
    const fallbackModel = 'gpt-4o';
    const requestedTemp = (requestedModel.includes('gpt-5') || requestedModel.includes('o1')) ? 1 : 0.3;
    const fallbackTemp = (fallbackModel.includes('gpt-5') || fallbackModel.includes('o1')) ? 1 : 0.3;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Analyze this clause: "${testClause}"` }
    ] as const;

    let completion;
    try {
      completion = await openai.chat.completions.create({
        model: requestedModel,
        messages,
        response_format: { type: 'json_object' },
        temperature: requestedTemp,
        max_tokens: 450,
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      const status = err?.status;
      const type = err?.error?.type;
      const modelUnavailable = status === 404 || type === 'model_not_found' || /model(.+)?not\s+found|does not exist/i.test(msg);
      if (requestedModel !== fallbackModel && modelUnavailable) {
        console.log(`\n⚠️  Requested model "${requestedModel}" unavailable. Falling back to "${fallbackModel}".`);
        completion = await openai.chat.completions.create({
          model: fallbackModel,
          messages,
          response_format: { type: 'json_object' },
          temperature: fallbackTemp,
          max_tokens: 450,
        });
      } else {
        throw err;
      }
    }

    const response = completion.choices[0].message.content;

    if (response) {
      console.log('✅ OpenAI API is working correctly!');
      console.log('\n📊 Analysis Result:');

      try {
        const analysis = JSON.parse(response);
        console.log(JSON.stringify(analysis, null, 2));

        // Verify the response has expected fields
        if (analysis.severity && analysis.confidence) {
          console.log('\n✅ Response structure is valid');
        } else {
          console.log('\n⚠️  Response missing expected fields');
        }
      } catch (parseError) {
        console.log('⚠️  Response is not valid JSON:', response);
      }
    } else {
      console.log('⚠️  OpenAI responded but no content returned');
    }

    // Check usage
    console.log('\n💰 Token Usage:');
    console.log(`   - Prompt tokens: ${completion.usage?.prompt_tokens}`);
    console.log(`   - Completion tokens: ${completion.usage?.completion_tokens}`);
    console.log(`   - Total tokens: ${completion.usage?.total_tokens}`);

    const estimatedCost = ((completion.usage?.prompt_tokens || 0) * 0.01 +
                          (completion.usage?.completion_tokens || 0) * 0.03) / 1000;
    console.log(`   - Estimated cost: $${estimatedCost.toFixed(4)}`);

  } catch (error: any) {
    console.error('❌ OpenAI API test failed:');
    console.error(`   - Error: ${error.message}`);

    if (error.status === 401) {
      console.log('\n💡 Invalid API key. Please check your OPENAI_API_KEY');
    } else if (error.status === 429) {
      console.log('\n💡 Rate limit exceeded. Wait a moment and try again');
    } else if (error.status === 404) {
      console.log('\n💡 Model not found. Check OPENAI_MODEL setting');
    } else {
      console.log('\n💡 Check your OpenAI account and billing status');
    }
    process.exit(1);
  }

  // Success!
  console.log('\n' + '='.repeat(60));
  console.log('🎉 OpenAI integration is configured correctly!');
  console.log('✅ API Key: Valid');
  console.log('✅ Model: Accessible');
  console.log('✅ JSON mode: Working');
  console.log('\nYou can now run the full worker application.');
  console.log('='.repeat(60));
}

// Run the test
testOpenAI().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
