import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { ProjectMember, ProjectMemberDocument } from './schemas/project-member.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    @InjectModel(ProjectMember.name)
    private projectMemberModel: Model<ProjectMemberDocument>,
    private usersService: UsersService,
  ) {}

  async create(createProjectDto: CreateProjectDto, contractorId: string) {
    const project = new this.projectModel({
      ...createProjectDto,
      contractorId,
    });
    return project.save();
  }

  async findAll(userId: string, userRole: UserRole) {
    let query = {};
    if (userRole === UserRole.OWNER) {
      query = { ownerId: userId };
    } else if (userRole === UserRole.CONTRACTOR) {
      query = { contractorId: userId };
    } else if (userRole === UserRole.WORKER) {
      const memberProjects = await this.projectMemberModel
        .find({ userId, active: true })
        .select('projectId')
        .exec();
      const projectIds = memberProjects.map((m) => m.projectId);
      query = { _id: { $in: projectIds } };
    }

    return this.projectModel.find(query).populate('ownerId', 'name email').populate('contractorId', 'name email').exec();
  }

  async findOne(id: string, userId: string, userRole: UserRole) {
    const project = await this.projectModel
      .findById(id)
      .populate('ownerId', 'name email')
      .populate('contractorId', 'name email')
      .exec();

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Authorization check
    if (userRole === UserRole.OWNER && project.ownerId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    if (
      userRole === UserRole.CONTRACTOR &&
      project.contractorId.toString() !== userId
    ) {
      throw new ForbiddenException('Access denied');
    }
    if (userRole === UserRole.WORKER) {
      const member = await this.projectMemberModel
        .findOne({ projectId: id, userId, active: true })
        .exec();
      if (!member) {
        throw new ForbiddenException('Access denied');
      }
    }

    return project;
  }

  async update(id: string, updateData: { name?: string; location?: string; status?: string }, userId: string, userRole: UserRole) {
    const project = await this.findOne(id, userId, userRole);
    
    if (userRole !== UserRole.CONTRACTOR && userRole !== UserRole.OWNER) {
      throw new ForbiddenException('Only contractor or owner can update project');
    }

    if (userRole === UserRole.CONTRACTOR && project.contractorId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }

    Object.assign(project, updateData);
    return project.save();
  }

  async addMember(projectId: string, addMemberDto: AddMemberDto, contractorId: string) {
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.contractorId.toString() !== contractorId) {
      throw new ForbiddenException('Only project contractor can add members');
    }

    const user = await this.usersService.findById(addMemberDto.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.WORKER) {
      throw new ForbiddenException('Only workers can be added as project members');
    }

    const existingMember = await this.projectMemberModel
      .findOne({
        projectId,
        userId: addMemberDto.userId,
      })
      .exec();

    if (existingMember) {
      existingMember.active = true;
      existingMember.trade = addMemberDto.trade;
      return existingMember.save();
    }

    const member = new this.projectMemberModel({
      projectId,
      userId: addMemberDto.userId,
      trade: addMemberDto.trade,
      active: true,
    });

    return member.save();
  }

  async removeMember(projectId: string, userId: string, contractorId: string) {
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.contractorId.toString() !== contractorId) {
      throw new ForbiddenException('Only project contractor can remove members');
    }

    const member = await this.projectMemberModel
      .findOne({ projectId, userId })
      .exec();

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    member.active = false;
    return member.save();
  }

  async getMembers(projectId: string) {
    return this.projectMemberModel
      .find({ projectId, active: true })
      .populate('userId', 'name email phone')
      .exec();
  }
}
