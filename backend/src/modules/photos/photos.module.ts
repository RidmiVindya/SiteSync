import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PhotosService } from './photos.service';
import { PhotosController, TaskPhotosController } from './photos.controller';
import { Photo, PhotoSchema } from './schemas/photo.schema';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Photo.name, schema: PhotoSchema }]),
    ProjectsModule,
  ],
  controllers: [PhotosController, TaskPhotosController],
  providers: [PhotosService],
  exports: [PhotosService],
})
export class PhotosModule {}
