'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { UserRole, Project, Photo, Task } from '@/types';
import apiClient from '@/lib/api-client';
import { useAuth } from '@/app/providers';

export default function OwnerProjectDetailPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.OWNER]}>
      <OwnerProjectDetailContent />
    </ProtectedRoute>
  );
}

function OwnerProjectDetailContent() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'timeline' | 'photos'>('timeline');
  const { logout } = useAuth();

  useEffect(() => {
    fetchProject();
    fetchPhotos();
    fetchTasks();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await apiClient.get(`/projects/${projectId}`);
      setProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
    }
  };

  const fetchPhotos = async () => {
    try {
      const response = await apiClient.get(`/projects/${projectId}/photos/album`);
      setPhotos(response.data || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await apiClient.get(`/projects/${projectId}/tasks`);
      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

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
            onClick={() => router.push('/owner/projects')}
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
          <h1 style={{ margin: 0, color: '#333', display: 'inline' }}>
            {project?.name || 'Project'}
          </h1>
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
      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{ margin: '0 0 0.5rem 0' }}>{project?.name}</h2>
          <p style={{ margin: '0 0 1rem 0', color: '#666' }}>{project?.location}</p>
          <span style={{
            display: 'inline-block',
            padding: '0.25rem 0.75rem',
            background: '#e3f2fd',
            color: '#1976d2',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}>
            {project?.status}
          </span>
        </div>

        <div style={{
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            borderBottom: '2px solid #f0f0f0'
          }}>
            <button
              onClick={() => setActiveView('timeline')}
              style={{
                padding: '1rem 2rem',
                background: activeView === 'timeline' ? '#667eea' : 'transparent',
                color: activeView === 'timeline' ? 'white' : '#666',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeView === 'timeline' ? 'bold' : 'normal'
              }}
            >
              Timeline
            </button>
            <button
              onClick={() => setActiveView('photos')}
              style={{
                padding: '1rem 2rem',
                background: activeView === 'photos' ? '#667eea' : 'transparent',
                color: activeView === 'photos' ? 'white' : '#666',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeView === 'photos' ? 'bold' : 'normal'
              }}
            >
              Completion Album
            </button>
          </div>
          <div style={{ padding: '2rem' }}>
            {loading ? (
              <div>Loading...</div>
            ) : (
              <>
                {activeView === 'timeline' && (
                  <TimelineView tasks={tasks} photos={photos} />
                )}
                {activeView === 'photos' && (
                  <PhotosAlbumView photos={photos} />
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function TimelineView({ tasks, photos }: { tasks: Task[]; photos: Photo[] }) {
  // Combine tasks and photos, sort by date
  const timelineItems = [
    ...tasks.map((task) => ({
      type: 'task' as const,
      id: task._id,
      title: task.title,
      date: task.createdAt,
      status: task.status,
      description: task.description,
    })),
    ...photos.map((photo) => ({
      type: 'photo' as const,
      id: photo._id,
      title: photo.caption || 'Photo uploaded',
      date: photo.createdAt,
      url: photo.url,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Project Timeline</h2>
      <div style={{ position: 'relative', paddingLeft: '2rem' }}>
        <div style={{
          position: 'absolute',
          left: '0.5rem',
          top: 0,
          bottom: 0,
          width: '2px',
          background: '#e0e0e0'
        }} />
        {timelineItems.map((item, index) => (
          <div
            key={`${item.type}-${item.id}`}
            style={{
              position: 'relative',
              marginBottom: '2rem',
              paddingLeft: '2rem'
            }}
          >
            <div style={{
              position: 'absolute',
              left: '-1.5rem',
              top: '0.25rem',
              width: '1rem',
              height: '1rem',
              borderRadius: '50%',
              background: item.type === 'task' ? '#667eea' : '#4caf50',
              border: '2px solid white',
              boxShadow: '0 0 0 2px #e0e0e0'
            }} />
            <div style={{
              background: '#f9f9f9',
              padding: '1rem',
              borderRadius: '4px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0 }}>{item.title}</h3>
                <span style={{
                  fontSize: '0.875rem',
                  color: '#666'
                }}>
                  {new Date(item.date).toLocaleDateString()}
                </span>
              </div>
              {item.type === 'task' && (
                <div>
                  <span style={{
                    padding: '0.25rem 0.5rem',
                    background: item.status === 'DONE' ? '#e8f5e9' : item.status === 'IN_PROGRESS' ? '#fff3e0' : '#fce4ec',
                    color: item.status === 'DONE' ? '#2e7d32' : item.status === 'IN_PROGRESS' ? '#f57c00' : '#c2185b',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    marginRight: '0.5rem'
                  }}>
                    {item.status}
                  </span>
                  {item.description && (
                    <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>{item.description}</p>
                  )}
                </div>
              )}
              {item.type === 'photo' && (
                <img
                  src={item.url}
                  alt={item.title}
                  style={{
                    maxWidth: '300px',
                    height: 'auto',
                    borderRadius: '4px',
                    marginTop: '0.5rem'
                  }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      {timelineItems.length === 0 && (
        <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
          No timeline items yet
        </p>
      )}
    </div>
  );
}

function PhotosAlbumView({ photos }: { photos: Photo[] }) {
  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Completion Album</h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '1.5rem'
      }}>
        {photos.map((photo) => (
          <div key={photo._id} style={{
            background: '#f9f9f9',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <img
              src={photo.url}
              alt={photo.caption || 'Project photo'}
              style={{
                width: '100%',
                height: '250px',
                objectFit: 'cover'
              }}
            />
            {photo.caption && (
              <div style={{ padding: '1rem' }}>
                <p style={{ margin: 0, color: '#666', fontSize: '0.875rem' }}>
                  {photo.caption}
                </p>
                <p style={{ margin: '0.5rem 0 0 0', color: '#999', fontSize: '0.75rem' }}>
                  {new Date(photo.createdAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
      {photos.length === 0 && (
        <p style={{ color: '#666', textAlign: 'center', padding: '3rem' }}>
          No photos uploaded yet
        </p>
      )}
    </div>
  );
}
