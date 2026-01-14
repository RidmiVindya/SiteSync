import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Photo, PhotoDocument } from './schemas/photo.schema';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { ProjectsService } from '../projects/projects.service';
import { UserRole } from '../users/schemas/user.schema';
import * as cloudinary from 'cloudinary';

@Injectable()
export class PhotosService {
  constructor(
    @InjectModel(Photo.name) private photoModel: Model<PhotoDocument>,
    private projectsService: ProjectsService,
  ) {
    // Configure Cloudinary
    cloudinary.v2.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async generateUploadSignature(folder: string) {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.v2.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      process.env.CLOUDINARY_API_SECRET || '',
    );

    return {
      signature,
      timestamp,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    };
  }

  async create(
    projectId: string,
    createPhotoDto: CreatePhotoDto,
    userId: string,
  ) {
    await this.projectsService.findOne(projectId, userId, UserRole.CONTRACTOR);

    const photo = new this.photoModel({
      ...createPhotoDto,
      projectId,
      uploadedBy: userId,
      taskId: createPhotoDto.taskId || undefined,
    });

    return photo.save();
  }

  async findByProject(projectId: string, userId: string, userRole: UserRole) {
    await this.projectsService.findOne(projectId, userId, userRole);

    return this.photoModel
      .find({ projectId })
      .populate('uploadedBy', 'name email')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByTask(taskId: string, userId: string, userRole: UserRole) {
    const photos = await this.photoModel
      .find({ taskId })
      .populate('uploadedBy', 'name email')
      .populate('projectId', 'name')
      .sort({ createdAt: -1 })
      .exec();

    if (photos.length > 0) {
      await this.projectsService.findOne(
        photos[0].projectId.toString(),
        userId,
        userRole,
      );
    }

    return photos;
  }

  async getCompletionAlbum(projectId: string, userId: string, userRole: UserRole) {
    await this.projectsService.findOne(projectId, userId, userRole);

    return this.photoModel
      .find({ projectId })
      .populate('uploadedBy', 'name email')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 })
      .exec();
  }

  async delete(photoId: string, userId: string, userRole: UserRole) {
    const photo = await this.photoModel.findById(photoId).exec();
    if (!photo) {
      throw new NotFoundException('Photo not found');
    }

    await this.projectsService.findOne(
      photo.projectId.toString(),
      userId,
      userRole,
    );

    if (userRole !== UserRole.CONTRACTOR) {
      throw new NotFoundException('Only contractor can delete photos');
    }

    // Delete from Cloudinary
    try {
      await cloudinary.v2.uploader.destroy(photo.cloudinaryPublicId);
    } catch (error) {
      console.error('Error deleting from Cloudinary:', error);
    }

    await this.photoModel.findByIdAndDelete(photoId).exec();
    return { message: 'Photo deleted successfully' };
  }
}
