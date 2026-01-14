'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { UserRole, Project, Task, Material, Photo, ProjectMember } from '@/types';
import apiClient from '@/lib/api-client';
import { useAuth } from '@/app/providers';
import PhotoUpload from '@/components/PhotoUpload';

export default function ProjectDetailPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.CONTRACTOR]}>
      <ProjectDetailContent />
    </ProtectedRoute>
  );
}

function ProjectDetailContent() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const [activeTab, setActiveTab] = useState<'tasks' | 'materials' | 'photos' | 'members'>('tasks');
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();

  useEffect(() => {
    fetchProject();
    fetchData();
  }, [projectId, activeTab]);

  const fetchProject = async () => {
    try {
      const response = await apiClient.get(`/projects/${projectId}`);
      setProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'tasks') {
        const response = await apiClient.get(`/projects/${projectId}/tasks`);
        setTasks(response.data.tasks || []);
      } else if (activeTab === 'materials') {
        const response = await apiClient.get(`/projects/${projectId}/materials`);
        setMaterials(response.data || []);
      } else if (activeTab === 'photos') {
        const response = await apiClient.get(`/projects/${projectId}/photos`);
        setPhotos(response.data || []);
      } else if (activeTab === 'members') {
        const response = await apiClient.get(`/projects/${projectId}/members`);
        setMembers(response.data || []);
      }
    } catch (error) {
      console.error(`Error fetching ${activeTab}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUploaded = () => {
    fetchData();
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
            onClick={() => router.push('/contractor/projects')}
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
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            borderBottom: '2px solid #f0f0f0'
          }}>
            {(['tasks', 'materials', 'photos', 'members'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '1rem 2rem',
                  background: activeTab === tab ? '#667eea' : 'transparent',
                  color: activeTab === tab ? 'white' : '#666',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: activeTab === tab ? 'bold' : 'normal',
                  textTransform: 'capitalize'
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div style={{ padding: '2rem' }}>
            {loading ? (
              <div>Loading...</div>
            ) : (
              <>
                {activeTab === 'tasks' && <TasksTab projectId={projectId} tasks={tasks} onUpdate={fetchData} />}
                {activeTab === 'materials' && <MaterialsTab projectId={projectId} materials={materials} onUpdate={fetchData} />}
                {activeTab === 'photos' && <PhotosTab projectId={projectId} photos={photos} onUpload={handlePhotoUploaded} />}
                {activeTab === 'members' && <MembersTab projectId={projectId} members={members} onUpdate={fetchData} />}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function TasksTab({ projectId, tasks, onUpdate }: { projectId: string; tasks: Task[]; onUpdate: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [trade, setTrade] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post(`/projects/${projectId}/tasks`, {
        title,
        trade,
        description,
      });
      setShowForm(false);
      setTitle('');
      setTrade('');
      setDescription('');
      onUpdate();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Tasks</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '0.5rem 1rem',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          + New Task
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreateTask} style={{
          padding: '1rem',
          background: '#f9f9f9',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          <select
            value={trade}
            onChange={(e) => setTrade(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
          >
            <option value="">Select trade</option>
            <option value="electrician">Electrician</option>
            <option value="carpenter">Carpenter</option>
            <option value="plumber">Plumber</option>
            <option value="waterproofing">Waterproofing</option>
            <option value="mason">Mason</option>
            <option value="painter">Painter</option>
            <option value="general">General</option>
          </select>
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', minHeight: '80px' }}
          />
          <div>
            <button type="submit" style={{
              padding: '0.5rem 1rem',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '0.5rem'
            }}>
              Create
            </button>
            <button type="button" onClick={() => setShowForm(false)} style={{
              padding: '0.5rem 1rem',
              background: '#ccc',
              color: '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <div>
        {tasks.map((task) => (
          <div key={task._id} style={{
            padding: '1rem',
            background: '#f9f9f9',
            borderRadius: '4px',
            marginBottom: '0.5rem'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{task.title}</h3>
            <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>{task.description}</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span style={{ padding: '0.25rem 0.5rem', background: '#e3f2fd', borderRadius: '4px', fontSize: '0.875rem' }}>
                {task.trade}
              </span>
              <span style={{ padding: '0.25rem 0.5rem', background: '#fff3e0', borderRadius: '4px', fontSize: '0.875rem' }}>
                {task.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MaterialsTab({ projectId, materials, onUpdate }: { projectId: string; materials: Material[]; onUpdate: () => void }) {
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Materials</h2>
      <div>
        {materials.map((material) => (
          <div key={material._id} style={{
            padding: '1rem',
            background: '#f9f9f9',
            borderRadius: '4px',
            marginBottom: '0.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ margin: 0 }}>{material.name}</h3>
              <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
                Stock: {material.currentStock} {material.unit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotosTab({ projectId, photos, onUpload }: { projectId: string; photos: Photo[]; onUpload: () => void }) {
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Photos</h2>
      <PhotoUpload projectId={projectId} onUploaded={onUpload} />
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1rem',
        marginTop: '2rem'
      }}>
        {photos.map((photo) => (
          <div key={photo._id} style={{ position: 'relative' }}>
            <img
              src={photo.url}
              alt={photo.caption || 'Project photo'}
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
    </div>
  );
}

function MembersTab({ projectId, members, onUpdate }: { projectId: string; members: ProjectMember[]; onUpdate: () => void }) {
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Members</h2>
      <div>
        {members.map((member) => (
          <div key={member._id} style={{
            padding: '1rem',
            background: '#f9f9f9',
            borderRadius: '4px',
            marginBottom: '0.5rem'
          }}>
            <h3 style={{ margin: 0 }}>
              {typeof member.userId === 'object' ? member.userId.name : 'Unknown'}
            </h3>
            <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
              Trade: {member.trade}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
