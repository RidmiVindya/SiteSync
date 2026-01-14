import { IsString, IsOptional } from 'class-validator';

export class RejectTaskDto {
  @IsString()
  @IsOptional()
  reason?: string;
}
