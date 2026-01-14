import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from './schemas/task.schema';
import {
  TaskAssignment,
  TaskAssignmentDocument,
  AcceptanceStatus,
} from './schemas/task-assignment.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { RejectTaskDto } from './dto/reject-task.dto';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    @InjectModel(TaskAssignment.name)
    private taskAssignmentModel: Model<TaskAssignmentDocument>,
    private projectsService: ProjectsService,
    private usersService: UsersService,
  ) {}

  async create(
    projectId: string,
    createTaskDto: CreateTaskDto,
    createdBy: string,
  ) {
    // Verify project access
    await this.projectsService.findOne(projectId, createdBy, UserRole.CONTRACTOR);

    const task = new this.taskModel({
      ...createTaskDto,
      projectId,
      createdBy,
      startDate: createTaskDto.startDate ? new Date(createTaskDto.startDate) : undefined,
      deadline: createTaskDto.deadline ? new Date(createTaskDto.deadline) : undefined,
    });

    return task.save();
  }

  async findAll(
    projectId: string,
    filters: {
      status?: TaskStatus;
      trade?: string;
      page?: number;
      limit?: number;
    },
    userId: string,
    userRole: UserRole,
  ) {
    // Verify project access
    await this.projectsService.findOne(projectId, userId, userRole);

    const query: any = { projectId };

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.trade) {
      query.trade = filters.trade;
    }

    if (userRole === UserRole.WORKER) {
      query.assignedTo = userId;
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      this.taskModel
        .find(query)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(query).exec(),
    ]);

    return {
      tasks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(taskId: string, userId: string, userRole: UserRole) {
    const task = await this.taskModel
      .findById(taskId)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('projectId', 'name location')
      .exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Verify project access
    await this.projectsService.findOne(
      task.projectId.toString(),
      userId,
      userRole,
    );

    const assignment = await this.taskAssignmentModel
      .findOne({ taskId, workerId: userId })
      .exec();

    return {
      ...task.toObject(),
      assignment,
    };
  }

  async update(
    taskId: string,
    updateData: Partial<CreateTaskDto>,
    userId: string,
    userRole: UserRole,
  ) {
    const task = await this.taskModel.findById(taskId).exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.projectsService.findOne(
      task.projectId.toString(),
      userId,
      userRole,
    );

    if (userRole !== UserRole.CONTRACTOR && task.createdBy.toString() !== userId) {
      throw new ForbiddenException('Only contractor can update tasks');
    }

    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate) as any;
    }
    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline) as any;
    }

    Object.assign(task, updateData);
    return task.save();
  }

  async assign(
    taskId: string,
    assignTaskDto: AssignTaskDto,
    assignedBy: string,
  ) {
    const task = await this.taskModel.findById(taskId).exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.projectsService.findOne(
      task.projectId.toString(),
      assignedBy,
      UserRole.CONTRACTOR,
    );

    const worker = await this.usersService.findById(assignTaskDto.workerId);
    if (!worker || worker.role !== UserRole.WORKER) {
      throw new BadRequestException('Invalid worker');
    }

    // Check if worker is a project member
    const members = await this.projectsService.getMembers(
      task.projectId.toString(),
    );
    const isMember = members.some(
      (m) => m.userId.toString() === assignTaskDto.workerId,
    );
    if (!isMember) {
      throw new ForbiddenException('Worker must be a project member');
    }

    task.assignedTo = assignTaskDto.workerId as any;
    task.status = TaskStatus.TODO;
    await task.save();

    const assignment = new this.taskAssignmentModel({
      taskId,
      workerId: assignTaskDto.workerId,
      assignedBy,
      startDate: assignTaskDto.startDate
        ? new Date(assignTaskDto.startDate)
        : undefined,
      deadline: assignTaskDto.deadline
        ? new Date(assignTaskDto.deadline)
        : undefined,
      acceptanceStatus: AcceptanceStatus.PENDING,
    });

    return assignment.save();
  }

  async accept(taskId: string, workerId: string) {
    const assignment = await this.taskAssignmentModel
      .findOne({ taskId, workerId })
      .exec();

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    if (assignment.acceptanceStatus !== AcceptanceStatus.PENDING) {
      throw new BadRequestException('Assignment already processed');
    }

    assignment.acceptanceStatus = AcceptanceStatus.ACCEPTED;
    assignment.acceptedAt = new Date();
    await assignment.save();

    const task = await this.taskModel.findById(taskId).exec();
    if (task) {
      task.status = TaskStatus.IN_PROGRESS;
      await task.save();
    }

    return assignment;
  }

  async reject(taskId: string, workerId: string, rejectTaskDto: RejectTaskDto) {
    const assignment = await this.taskAssignmentModel
      .findOne({ taskId, workerId })
      .exec();

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    if (assignment.acceptanceStatus !== AcceptanceStatus.PENDING) {
      throw new BadRequestException('Assignment already processed');
    }

    assignment.acceptanceStatus = AcceptanceStatus.REJECTED;
    assignment.rejectedAt = new Date();
    assignment.reason = rejectTaskDto.reason;
    await assignment.save();

    const task = await this.taskModel.findById(taskId).exec();
    if (task) {
      task.assignedTo = undefined;
      task.status = TaskStatus.TODO;
      await task.save();
    }

    return assignment;
  }

  async updateStatus(
    taskId: string,
    updateStatusDto: UpdateTaskStatusDto,
    userId: string,
    userRole: UserRole,
  ) {
    const task = await this.taskModel.findById(taskId).exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (userRole === UserRole.WORKER && task.assignedTo?.toString() !== userId) {
      throw new ForbiddenException('Only assigned worker can update status');
    }

    // Validate status transitions
    if (
      task.status === TaskStatus.DONE &&
      updateStatusDto.status !== TaskStatus.DONE
    ) {
      throw new BadRequestException('Cannot change status from DONE');
    }

    task.status = updateStatusDto.status;
    return task.save();
  }
}
