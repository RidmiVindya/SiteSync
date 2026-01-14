'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { UserRole, Task } from '@/types';
import apiClient from '@/lib/api-client';
import { useAuth } from '@/app/providers';

export default function WorkerTasksPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.WORKER]}>
      <WorkerTasksContent />
    </ProtectedRoute>
  );
}

function WorkerTasksContent() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      // Get all projects the worker is a member of, then get tasks
      const projectsResponse = await apiClient.get('/projects');
      const projects = projectsResponse.data;
      
      const allTasks: Task[] = [];
      for (const project of projects) {
        try {
          const tasksResponse = await apiClient.get(`/projects/${project._id}/tasks`);
          const projectTasks = tasksResponse.data.tasks || [];
          allTasks.push(...projectTasks.filter((task: Task) => 
            typeof task.assignedTo === 'object' 
              ? task.assignedTo._id === user?.id 
              : task.assignedTo === user?.id
          ));
        } catch (error) {
          console.error(`Error fetching tasks for project ${project._id}:`, error);
        }
      }
      
      setTasks(allTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading tasks...</div>;
  }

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
        <h1 style={{ margin: 0, color: '#333' }}>SiteSync - My Tasks</h1>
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
        <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Assigned Tasks</h2>
        <div>
          {tasks.map((task) => (
            <div
              key={task._id}
              onClick={() => router.push(`/worker/tasks/${task._id}`)}
              style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                marginBottom: '1rem',
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              }}
            >
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>{task.title}</h3>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>{task.description}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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
            </div>
          ))}
        </div>
        {tasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
            <p>No tasks assigned yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}
