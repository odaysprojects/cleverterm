'use client';

import { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { createClient } from '../../../lib/supabase/client';
import { useProcessingJobs } from './ProcessingJobsContext';

interface UploadSectionProps {
  userId: string;
  creditBalance: number;
}

// Compute SHA256 hash of file
async function computeSHA256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Get API base URL
function getApiBaseUrl(): string {
  const rawBase = process.env.NEXT_PUBLIC_API_URL;
  if (!rawBase || rawBase.trim() === '') return 'http://localhost:4000';
  const trimmed = rawBase.trim();
  if (/^:?\d{2,5}$/.test(trimmed)) return `http://localhost:${trimmed.replace(/^:/, '')}`;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return 'http://localhost:4000';
  }
}

export default function UploadSection({ userId, creditBalance }: UploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<'EMPLOYEE' | 'CONTRACTOR' | 'FREELANCER'>('EMPLOYEE');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('US-CA');
  const { addJob } = useProcessingJobs();
  const supabase = useMemo(() => (typeof window !== 'undefined' ? createClient() : null), []);
  const apiBase = useMemo(() => getApiBaseUrl(), []);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Validate file size
    if (file.size > 20 * 1024 * 1024) {
      setError('File size must be less than 20MB');
      return;
    }

    // Credits disabled for beta - free unlimited
    // if (creditBalance < 1) {
    //   setError('Insufficient credits. Please purchase more credits.');
    //   return;
    // }

    setError(null);
    setUploading(true);

    try {
      // Step 1: Get auth token
      setUploadProgress('Authenticating...');
      const { data: sessionData } = await supabase!.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        throw new Error('Please sign in to upload contracts');
      }

      // Step 2: Compute file hash
      setUploadProgress('Processing file...');
      const sha256 = await computeSHA256(file);

      // Step 3: Create document via API (gets presigned upload URL)
      setUploadProgress('Preparing upload...');
      const createResponse = await fetch(`${apiBase}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'application/pdf',
          fileSize: file.size,
          sha256,
        }),
      });

      if (!createResponse.ok) {
        const errorData = await createResponse.json();
        if (errorData.code === 'DUPLICATE_DOCUMENT') {
          throw new Error('You\'ve already uploaded this contract');
        }
        throw new Error(errorData.error || 'Failed to prepare upload');
      }

      const { documentId, uploadUrl } = await createResponse.json();

      // Step 4: Upload file to storage using presigned URL
      setUploadProgress('Uploading contract...');
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type || 'application/pdf',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      // Step 5: Start processing
      setUploadProgress('Starting analysis...');
      const processResponse = await fetch(`${apiBase}/documents/${documentId}/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          persona: selectedPersona,
          jurisdiction: selectedJurisdiction,
        }),
      });

      if (!processResponse.ok) {
        const errorData = await processResponse.json();
        throw new Error(errorData.error || 'Failed to start analysis');
      }

      const { reportId } = await processResponse.json();

      // Add job to processing queue (non-blocking)
      addJob(reportId, file.name, selectedPersona, selectedJurisdiction);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  }, [userId, selectedPersona, selectedJurisdiction, supabase, addJob, apiBase]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg', '.tiff'],
    },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div className="space-y-4">
      {/* File Upload Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-black bg-black/5' : 'border-black/10 hover:border-black/20'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />

        <svg className="w-10 h-10 mx-auto mb-4 text-black/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>

        {isDragActive ? (
          <p className="text-black font-medium">Drop your contract here</p>
        ) : (
          <>
            <p className="text-black font-medium mb-1">
              Drag & drop your contract, or click to browse
            </p>
            <p className="text-sm text-black/40">
              PDF, DOCX, or images (max 20MB, 80 pages)
            </p>
          </>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-black mb-2">
            I am a...
          </label>
          <select
            value={selectedPersona}
            onChange={(e) => setSelectedPersona(e.target.value as any)}
            disabled={uploading}
            className="w-full px-3 py-2.5 border border-black/10 rounded-xl bg-white text-black focus:outline-none focus:border-black/30 disabled:opacity-50"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="CONTRACTOR">Contractor</option>
            <option value="FREELANCER">Freelancer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">
            Location
          </label>
          <select
            value={selectedJurisdiction}
            onChange={(e) => setSelectedJurisdiction(e.target.value)}
            disabled={uploading}
            className="w-full px-3 py-2.5 border border-black/10 rounded-xl bg-white text-black focus:outline-none focus:border-black/30 disabled:opacity-50"
          >
            <option value="US-CA">California, US</option>
            <option value="US-NY">New York, US</option>
            <option value="CA-BC">British Columbia, CA</option>
            <option value="CA-ON">Ontario, CA</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Loading State */}
      {uploading && (
        <div className="p-4 bg-black/5 rounded-xl">
          <div className="flex items-center text-black/70 text-sm">
            <span className="spinner mr-3" />
            <span>{uploadProgress || 'Processing...'}</span>
          </div>
        </div>
      )}

      {/* Beta Badge */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Free during beta
        </span>
      </div>
    </div>
  );
}
