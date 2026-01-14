'use client';

import { useState } from 'react';
import apiClient from '@/lib/api-client';

interface PhotoUploadProps {
  projectId: string;
  taskId?: string;
  onUploaded?: () => void;
}

export default function PhotoUpload({ projectId, taskId, onUploaded }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Get upload signature from backend
      const signatureResponse = await apiClient.post(
        `/projects/${projectId}/photos/signature`
      );
      const { signature, timestamp, cloudName, apiKey } = signatureResponse.data;

      // Upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp.toString());
      formData.append('signature', signature);
      formData.append('folder', `sitesync/projects/${projectId}`);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const uploadData = await uploadResponse.json();

      // Save photo metadata to backend
      await apiClient.post(`/projects/${projectId}/photos`, {
        cloudinaryPublicId: uploadData.public_id,
        url: uploadData.secure_url,
        taskId: taskId || undefined,
        caption: caption || undefined,
      });

      setCaption('');
      if (onUploaded) {
        onUploaded();
      }
    } catch (error) {
      console.error('Error uploading photo:', error);
      alert('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{
      padding: '1rem',
      background: '#f9f9f9',
      borderRadius: '4px',
      marginBottom: '1rem'
    }}>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={uploading}
        style={{ marginBottom: '0.5rem' }}
      />
      <input
        type="text"
        placeholder="Caption (optional)"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        style={{
          width: '100%',
          padding: '0.5rem',
          border: '1px solid #ddd',
          borderRadius: '4px',
          marginBottom: '0.5rem'
        }}
      />
      {uploading && <p style={{ color: '#666', fontSize: '0.875rem' }}>Uploading...</p>}
    </div>
  );
}
