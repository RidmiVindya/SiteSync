import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PhotosService } from './photos.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/schemas/user.schema';

@Controller('projects/:projectId/photos')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Post('signature')
  @Roles(UserRole.CONTRACTOR)
  getUploadSignature(
    @Param('projectId') projectId: string,
    @CurrentUser() user: any,
  ) {
    const folder = `sitesync/projects/${projectId}`;
    return this.photosService.generateUploadSignature(folder);
  }

  @Post()
  @Roles(UserRole.CONTRACTOR)
  create(
    @Param('projectId') projectId: string,
    @Body() createPhotoDto: CreatePhotoDto,
    @CurrentUser() user: any,
  ) {
    return this.photosService.create(projectId, createPhotoDto, user.id);
  }

  @Get()
  findAll(@Param('projectId') projectId: string, @CurrentUser() user: any) {
    return this.photosService.findByProject(projectId, user.id, user.role);
  }

  @Get('album')
  @Roles(UserRole.OWNER, UserRole.CONTRACTOR)
  getCompletionAlbum(
    @Param('projectId') projectId: string,
    @CurrentUser() user: any,
  ) {
    return this.photosService.getCompletionAlbum(projectId, user.id, user.role);
  }

  @Delete(':id')
  @Roles(UserRole.CONTRACTOR)
  delete(@Param('id') photoId: string, @CurrentUser() user: any) {
    return this.photosService.delete(photoId, user.id, user.role);
  }
}

@Controller('tasks/:taskId/photos')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TaskPhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Get()
  findAll(@Param('taskId') taskId: string, @CurrentUser() user: any) {
    return this.photosService.findByTask(taskId, user.id, user.role);
  }
}
