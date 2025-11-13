'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@lumdeal/ui';
import { createClient } from '../../../lib/supabase/client';
import { useRouter } from 'next/navigation';

interface UploadSectionProps {
  userId: string;
  creditBalance: number;
}

export default function UploadSection({ userId, creditBalance }: UploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<'EMPLOYEE' | 'CONTRACTOR' | 'FREELANCER'>('EMPLOYEE');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('US-CA');
  const router = useRouter();
  const supabase = createClient();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Validate file
    if (file.size > 20 * 1024 * 1024) {
      setError('File size must be less than 20MB');
      return;
    }

    if (creditBalance < 1) {
      setError('Insufficient credits. Please purchase more credits to continue.');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // Generate unique file path
      const timestamp = Date.now();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${userId}/${timestamp}-${sanitizedFileName}`;

      // Upload to Supabase Storage
      const { error: uploadError, data } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Create document record
      const { data: document, error: dbError } = await supabase
        .from('documents')
        .insert({
          user_id: userId,
          storage_path: filePath,
          mime_type: file.type,
          sha256: '', // Would be calculated server-side
          pages: 0, // Would be determined during processing
          file_name: file.name,
          size_bytes: file.size,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Create report and start processing
      const { data: report, error: reportError } = await supabase
        .from('reports')
        .insert({
          user_id: userId,
          document_id: document.id,
          persona: selectedPersona,
          jurisdiction: selectedJurisdiction,
          deal_score: 0,
          confidence_avg: 0,
          processing_state: 'QUEUED',
          all_green_flag: false,
        })
        .select()
        .single();

      if (reportError) throw reportError;

      // TODO: Trigger processing job via API
      // await fetch('/api/documents/process', {
      //   method: 'POST',
      //   body: JSON.stringify({ documentId: document.id, reportId: report.id }),
      // });

      // Redirect to report page
      router.push(`/report/${report.id}`);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [userId, creditBalance, selectedPersona, selectedJurisdiction, supabase, router]);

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
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-cyan-500 bg-cyan-50' : 'border-gray-300 hover:border-gray-400'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />

        <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>

        {isDragActive ? (
          <p className="text-cyan-600 font-medium">Drop your contract here</p>
        ) : (
          <>
            <p className="text-gray-700 font-medium mb-1">
              Drag & drop your contract, or click to browse
            </p>
            <p className="text-sm text-gray-500">
              PDF, DOCX, or images (max 20MB, 80 pages)
            </p>
          </>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            I am a...
          </label>
          <select
            value={selectedPersona}
            onChange={(e) => setSelectedPersona(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="CONTRACTOR">Contractor</option>
            <option value="FREELANCER">Freelancer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <select
            value={selectedJurisdiction}
            onChange={(e) => setSelectedJurisdiction(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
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
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Credit Warning */}
      {creditBalance === 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
          You have no credits remaining. <a href="/pricing" className="underline font-medium">Buy more credits</a> to analyze contracts.
        </div>
      )}

      {/* Loading State */}
      {uploading && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
          <div className="flex items-center">
            <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Uploading and starting analysis...
          </div>
        </div>
      )}
    </div>
  );
}