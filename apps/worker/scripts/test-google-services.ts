import { DocumentProcessorServiceClient } from '@google-cloud/documentai';
import { DlpServiceClient } from '@google-cloud/dlp';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

const REQUIRED_ENV_VARS = [
  'GOOGLE_PROJECT_ID',
  'GOOGLE_DOCAI_PROCESSOR_ID',
  'GOOGLE_DOCAI_LOCATION',
  'GOOGLE_DLP_LOCATION',
  'GOOGLE_APPLICATION_CREDENTIALS',
];

async function testGoogleServices() {
  console.log('🧪 Testing Google Cloud Services for Clever Term\n');
  console.log('=' .repeat(60));

  // Step 1: Check environment variables
  console.log('\n📋 Step 1: Checking environment variables...');
  const missingVars = REQUIRED_ENV_VARS.filter((v) => !process.env[v]);

  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach((v) => console.error(`   - ${v}`));
    process.exit(1);
  }

  console.log('✅ All required environment variables are set');
  console.log(`   - Project ID: ${process.env.GOOGLE_PROJECT_ID}`);
  console.log(`   - Processor ID: ${process.env.GOOGLE_DOCAI_PROCESSOR_ID}`);
  console.log(`   - Document AI Location: ${process.env.GOOGLE_DOCAI_LOCATION}`);
  console.log(`   - DLP Location: ${process.env.GOOGLE_DLP_LOCATION}`);
  console.log(`   - Credentials: ${process.env.GOOGLE_APPLICATION_CREDENTIALS}`);

  // Step 2: Test Document AI
  console.log('\n📄 Step 2: Testing Document AI connection...');
  try {
    const docAI = new DocumentProcessorServiceClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });

    // Try to get processor info to verify connection
    const processorName = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_DOCAI_LOCATION}/processors/${process.env.GOOGLE_DOCAI_PROCESSOR_ID}`;

    console.log(`   - Attempting to connect to processor: ${processorName}`);

    // Test with a simple PDF-like document (using application/pdf mime type)
    // For testing, we'll use a minimal valid PDF structure
    const pdfContent = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT /F1 24 Tf 100 700 Td (Test Document) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000274 00000 n\ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n362\n%%EOF');

    const testDocument = {
      content: pdfContent.toString('base64'),
      mimeType: 'application/pdf',
    };

    const request = {
      name: processorName,
      rawDocument: testDocument,
    };

    const [result] = await docAI.processDocument(request);

    if (result.document?.text) {
      console.log('✅ Document AI is working correctly!');
      console.log(`   - Extracted text: "${result.document.text.trim()}"`);
    } else {
      console.log('⚠️  Document AI responded but no text extracted');
    }
  } catch (error: any) {
    console.error('❌ Document AI test failed:');
    console.error(`   - Error: ${error.message}`);
    if (error.code) {
      console.error(`   - Code: ${error.code}`);
    }
    if (error.details) {
      console.error(`   - Details: ${error.details}`);
    }
    console.log('\n💡 Common issues:');
    console.log('   - Check that Document AI API is enabled in GCP Console');
    console.log('   - Verify the processor ID is correct');
    console.log('   - Ensure service account has "Document AI API User" role');
    console.log('   - Confirm the processor location matches your configuration');
    process.exit(1);
  }

  // Step 3: Test DLP
  console.log('\n🔒 Step 3: Testing Cloud DLP connection...');
  try {
    const dlp = new DlpServiceClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });

    const parent = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_DLP_LOCATION}`;

    console.log(`   - Attempting to connect to DLP: ${parent}`);

    // Test with sample text containing PII
    const testText = 'My name is John Doe and my email is john.doe@example.com. Call me at 555-123-4567.';

    const request = {
      parent,
      item: {
        value: testText,
      },
      deidentifyConfig: {
        infoTypeTransformations: {
          transformations: [
            {
              primitiveTransformation: {
                replaceConfig: {
                  newValue: {
                    stringValue: '[REDACTED]',
                  },
                },
              },
            },
          ],
        },
      },
      inspectConfig: {
        infoTypes: [
          { name: 'PERSON_NAME' },
          { name: 'EMAIL_ADDRESS' },
          { name: 'PHONE_NUMBER' },
        ],
      },
    };

    const [response] = await dlp.deidentifyContent(request);

    if (response.item?.value) {
      console.log('✅ Cloud DLP is working correctly!');
      console.log(`   - Original: "${testText}"`);
      console.log(`   - Redacted: "${response.item.value}"`);

      // Check if redaction actually happened
      if (response.item.value !== testText) {
        console.log('   - PII redaction successful! 🎉');
      } else {
        console.log('   - ⚠️  No PII was redacted (this might be okay if DLP didn\'t detect any)');
      }
    } else {
      console.log('⚠️  DLP responded but no redacted text returned');
    }
  } catch (error: any) {
    console.error('❌ Cloud DLP test failed:');
    console.error(`   - Error: ${error.message}`);
    if (error.code) {
      console.error(`   - Code: ${error.code}`);
    }
    if (error.details) {
      console.error(`   - Details: ${error.details}`);
    }
    console.log('\n💡 Common issues:');
    console.log('   - Check that Cloud DLP API is enabled in GCP Console');
    console.log('   - Ensure service account has "DLP Administrator" or similar role');
    console.log('   - Verify the DLP location is available (try "global" if region fails)');
    process.exit(1);
  }

  // Success!
  console.log('\n' + '='.repeat(60));
  console.log('🎉 All Google Cloud services are configured correctly!');
  console.log('✅ Document AI: Ready');
  console.log('✅ Cloud DLP: Ready');
  console.log('\nYou can now run the full worker application.');
  console.log('='.repeat(60));
}

// Run the tests
testGoogleServices().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
