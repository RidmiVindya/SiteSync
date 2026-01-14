export enum UserRole {
  OWNER = 'OWNER',
  CONTRACTOR = 'CONTRACTOR',
  WORKER = 'WORKER',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Project {
  _id: string;
  name: string;
  location: string;
  ownerId: string | User;
  contractorId: string | User;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  projectId: string | Project;
  title: string;
  trade: string;
  description?: string;
  startDate?: string;
  deadline?: string;
  status: string;
  createdBy: string | User;
  assignedTo?: string | User;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAssignment {
  _id: string;
  taskId: string;
  workerId: string;
  assignedBy: string;
  startDate?: string;
  deadline?: string;
  acceptanceStatus: string;
  acceptedAt?: string;
  rejectedAt?: string;
  reason?: string;
}

export interface Material {
  _id: string;
  projectId: string;
  name: string;
  unit: string;
  currentStock: number;
}

export interface MaterialTransaction {
  _id: string;
  projectId: string;
  materialId: string | Material;
  type: 'IN' | 'OUT';
  qty: number;
  taskId?: string;
  note?: string;
  createdBy: string | User;
  createdAt: string;
}

export interface Photo {
  _id: string;
  projectId: string | Project;
  taskId?: string | Task;
  cloudinaryPublicId: string;
  url: string;
  caption?: string;
  uploadedBy: string | User;
  createdAt: string;
}

export interface ProjectMember {
  _id: string;
  projectId: string;
  userId: string | User;
  trade: string;
  active: boolean;
}
