import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { TransactionType } from '../schemas/material-transaction.schema';

export class CreateTransactionDto {
  @IsString()
  @IsNotEmpty()
  materialId: string;

  @IsEnum(TransactionType)
  @IsNotEmpty()
  type: TransactionType;

  @IsNumber()
  @IsNotEmpty()
  @Min(0.01)
  qty: number;

  @IsString()
  @IsOptional()
  taskId?: string;

  @IsString()
  @IsOptional()
  note?: string;
}
