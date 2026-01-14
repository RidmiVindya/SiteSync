import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { RejectTaskDto } from './dto/reject-task.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/schemas/user.schema';

@Controller('projects/:projectId/tasks')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(UserRole.CONTRACTOR)
  create(
    @Param('projectId') projectId: string,
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.create(projectId, createTaskDto, user.id);
  }

  @Get()
  findAll(
    @Param('projectId') projectId: string,
    @CurrentUser() user: any,
    @Query('status') status?: string,
    @Query('trade') trade?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tasksService.findAll(
      projectId,
      {
        status: status as any,
        trade,
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined,
      },
      user.id,
      user.role,
    );
  }

  @Get(':id')
  findOne(@Param('id') taskId: string, @CurrentUser() user: any) {
    return this.tasksService.findOne(taskId, user.id, user.role);
  }

  @Patch(':id')
  @Roles(UserRole.CONTRACTOR)
  update(
    @Param('id') taskId: string,
    @Body() updateData: Partial<CreateTaskDto>,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.update(taskId, updateData, user.id, user.role);
  }

  @Post(':id/assign')
  @Roles(UserRole.CONTRACTOR)
  assign(
    @Param('id') taskId: string,
    @Body() assignTaskDto: AssignTaskDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.assign(taskId, assignTaskDto, user.id);
  }

  @Post(':id/accept')
  @Roles(UserRole.WORKER)
  accept(@Param('id') taskId: string, @CurrentUser() user: any) {
    return this.tasksService.accept(taskId, user.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.WORKER)
  reject(
    @Param('id') taskId: string,
    @Body() rejectTaskDto: RejectTaskDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.reject(taskId, user.id, rejectTaskDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') taskId: string,
    @Body() updateStatusDto: UpdateTaskStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.updateStatus(
      taskId,
      updateStatusDto,
      user.id,
      user.role,
    );
  }
}
