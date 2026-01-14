'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { UserRole, Task, TaskAssignment, Photo } from '@/types';
import apiClient from '@/lib/api-client';
import { useAuth } from '@/app/providers';

export default function TaskDetailPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.WORKER]}>
      <TaskDetailContent />
    </ProtectedRoute>
  );
}

function TaskDetailContent() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;
  const [task, setTask] = useState<any>(null);
  const [projectId, setProjectId] = useState<string>('');
  const [assignment, setAssignment] = useState<TaskAssignment | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  useEffect(() => {
    if (projectId) {
      fetchPhotos();
    }
  }, [projectId, taskId]);

  const fetchTask = async () => {
    try {
      // Search through projects to find the task
      const projectsResponse = await apiClient.get('/projects');
      const projects = projectsResponse.data;
      
      for (const project of projects) {
        try {
          const tasksResponse = await apiClient.get(`/projects/${project._id}/tasks`);
          const foundTask = tasksResponse.data.tasks?.find((t: Task) => t._id === taskId);
          if (foundTask) {
            const taskDetailResponse = await apiClient.get(`/projects/${project._id}/tasks/${taskId}`);
            setTask(taskDetailResponse.data);
            setProjectId(project._id);
            setAssignment(taskDetailResponse.data.assignment || null);
            break;
          }
        } catch (err) {
          continue;
        }
      }
    } catch (err) {
      console.error('Error fetching task:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPhotos = async () => {
    if (!projectId) return;
    try {
      const response = await apiClient.get(`/tasks/${taskId}/photos`);
      setPhotos(response.data || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  };

  const handleAccept = async () => {
    if (!projectId) return;
    setProcessing(true);
    try {
      await apiClient.post(`/projects/${projectId}/tasks/${taskId}/accept`);
      await fetchTask();
    } catch (error) {
      console.error('Error accepting task:', error);
      alert('Failed to accept task');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!projectId) return;
    if (!showRejectForm) {
      setShowRejectForm(true);
      return;
    }

    setProcessing(true);
    try {
      await apiClient.post(`/projects/${projectId}/tasks/${taskId}/reject`, {
        reason: rejectReason,
      });
      await fetchTask();
      setShowRejectForm(false);
      setRejectReason('');
    } catch (error) {
      console.error('Error rejecting task:', error);
      alert('Failed to reject task');
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!projectId) return;
    setProcessing(true);
    try {
      await apiClient.patch(`/projects/${projectId}/tasks/${taskId}/status`, {
        status: newStatus,
      });
      await fetchTask();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading task...</div>;
  }

  if (!task) {
    return <div style={{ padding: '2rem' }}>Task not found</div>;
  }

  const canAcceptReject = assignment?.acceptanceStatus === 'PENDING';
  const isAccepted = assignment?.acceptanceStatus === 'ACCEPTED';

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <header style={{
        background: 'white',
        padding: '1rem 2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <button
            onClick={() => router.push('/worker/tasks')}
            style={{
              background: 'none',
              border: 'none',
              color: '#667eea',
              cursor: 'pointer',
              marginRight: '1rem'
            }}
          >
            ← Back
          </button>
          <h1 style={{ margin: 0, color: '#333', display: 'inline' }}>{task.title}</h1>
        </div>
        <button
          onClick={logout}
          style={{
            padding: '0.5rem 1rem',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </header>
      <main style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{ marginTop: 0 }}>Task Details</h2>
          <p style={{ color: '#666', marginBottom: '1rem' }}>{task.description}</p>
          
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <span style={{
              padding: '0.25rem 0.75rem',
              background: '#e3f2fd',
              color: '#1976d2',
              borderRadius: '12px',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              {task.trade}
            </span>
            <span style={{
              padding: '0.25rem 0.75rem',
              background: task.status === 'DONE' ? '#e8f5e9' : task.status === 'IN_PROGRESS' ? '#fff3e0' : '#fce4ec',
              color: task.status === 'DONE' ? '#2e7d32' : task.status === 'IN_PROGRESS' ? '#f57c00' : '#c2185b',
              borderRadius: '12px',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              {task.status}
            </span>
          </div>

          {canAcceptReject && (
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
              <button
                onClick={handleAccept}
                disabled={processing}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: processing ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Accept Task
              </button>
              <button
                onClick={handleReject}
                disabled={processing}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: processing ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Reject Task
              </button>
            </div>
          )}

          {showRejectForm && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff3e0', borderRadius: '4px' }}>
              <textarea
                placeholder="Reason for rejection (optional)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '80px',
                  marginBottom: '0.5rem'
                }}
              />
              <button
                onClick={handleReject}
                disabled={processing}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: processing ? 'not-allowed' : 'pointer'
                }}
              >
                Confirm Rejection
              </button>
            </div>
          )}

          {isAccepted && (
            <div style={{ marginTop: '1.5rem' }}>
              <h3>Update Status</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusUpdate(status)}
                    disabled={processing || task.status === status}
                    style={{
                      padding: '0.5rem 1rem',
                      background: task.status === status ? '#667eea' : '#f0f0f0',
                      color: task.status === status ? 'white' : '#333',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: processing || task.status === status ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginTop: 0 }}>Task Photos</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            {photos.map((photo) => (
              <div key={photo._id}>
                <img
                  src={photo.url}
                  alt={photo.caption || 'Task photo'}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '4px'
                  }}
                />
                {photo.caption && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
                    {photo.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
          {photos.length === 0 && (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              No photos uploaded yet
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
