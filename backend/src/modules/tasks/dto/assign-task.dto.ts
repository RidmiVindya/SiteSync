import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

export class AssignTaskDto {
  @IsString()
  @IsNotEmpty()
  workerId: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  deadline?: string;
}
