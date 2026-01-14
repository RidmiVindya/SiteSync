import { IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { ProjectStatus } from '../schemas/project.schema';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsString()
  @IsNotEmpty()
  ownerId: string;

  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}
