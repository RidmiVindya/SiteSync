import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProjectMemberDocument = ProjectMember & Document;

export enum TradeType {
  ELECTRICIAN = 'electrician',
  CARPENTER = 'carpenter',
  PLUMBER = 'plumber',
  WATERPROOFING = 'waterproofing',
  MASON = 'mason',
  PAINTER = 'painter',
  GENERAL = 'general',
}

@Schema({ timestamps: true })
export class ProjectMember {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: TradeType, required: true })
  trade: TradeType;

  @Prop({ default: true })
  active: boolean;
}

export const ProjectMemberSchema = SchemaFactory.createForClass(ProjectMember);

// Compound unique index
ProjectMemberSchema.index({ projectId: 1, userId: 1 }, { unique: true });
