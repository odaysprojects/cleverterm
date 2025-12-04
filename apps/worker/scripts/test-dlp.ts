/**
 * Test Google Cloud DLP (PII Redaction)
 */
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import { DlpServiceClient } from '@google-cloud/dlp';

// Ensure credentials file exists
const fs = require('fs');
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64 && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  const credPath = '/tmp/gcp_sa_dlp_test.json';
  const decoded = Buffer.from(process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64, 'base64').toString('utf-8');
  fs.writeFileSync(credPath, decoded);
  process.env.GOOGLE_APPLICATION_CREDENTIALS = credPath;
  console.log('Created credentials file from base64');
}

const dlp = new DlpServiceClient();

async function testRedaction() {
  console.log('🔐 Testing Google DLP PII Redaction...\n');

  const projectId = process.env.GOOGLE_PROJECT_ID;
  const location = process.env.GOOGLE_DLP_LOCATION || 'global';

  console.log(`Project ID: ${projectId}`);
  console.log(`Location: ${location}\n`);

  if (!projectId) {
    console.error('❌ GOOGLE_PROJECT_ID not set');
    process.exit(1);
  }

  // Test text with various PII
  const testText = `
    This agreement is between John Smith (john.smith@example.com)
    located at 123 Main Street, San Francisco, CA 94102
    and can be reached at (415) 555-1234.

    Credit card ending in 4242-4242-4242-4242 will be charged.
  `;

  console.log('📄 Original text:');
  console.log(testText);
  console.log('\n---\n');

  const infoTypes = [
    { name: 'PERSON_NAME' },
    { name: 'EMAIL_ADDRESS' },
    { name: 'PHONE_NUMBER' },
    { name: 'STREET_ADDRESS' },
    { name: 'CREDIT_CARD_NUMBER' },
  ];

  const request = {
    parent: `projects/${projectId}/locations/${location}`,
    inspectConfig: {
      infoTypes: infoTypes,
    },
    deidentifyConfig: {
      infoTypeTransformations: {
        transformations: [
          {
            infoTypes: infoTypes,
            primitiveTransformation: {
              replaceConfig: {
                newValue: { stringValue: '[REDACTED]' },
              },
            },
          },
        ],
      },
    },
    item: { value: testText },
  };

  try {
    console.log('🔄 Calling DLP API...');
    const startTime = Date.now();
    const [response] = await dlp.deidentifyContent(request);
    const duration = Date.now() - startTime;

    console.log(`✅ DLP call completed in ${duration}ms\n`);
    console.log('🔒 Redacted text:');
    console.log(response.item?.value || 'No result');

    // Check what was found
    const hasRedacted = response.item?.value?.includes('[REDACTED]');
    console.log(`\n${hasRedacted ? '✅' : '❌'} Redaction ${hasRedacted ? 'successful' : 'failed'}`);

  } catch (error: any) {
    console.error('❌ DLP Error:', error.message);
    if (error.code === 7) {
      console.error('\n⚠️  You may need to enable the DLP API:');
      console.error('   gcloud services enable dlp.googleapis.com');
    }
    if (error.code === 3) {
      console.error('\n⚠️  Check your project ID and location settings');
    }
  }
}

testRedaction();
