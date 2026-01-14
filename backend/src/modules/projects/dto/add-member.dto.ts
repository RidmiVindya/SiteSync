import { IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { TradeType } from '../schemas/project-member.schema';

export class AddMemberDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsEnum(TradeType)
  @IsNotEmpty()
  trade: TradeType;
}
