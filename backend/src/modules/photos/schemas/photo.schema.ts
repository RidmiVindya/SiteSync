import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PhotoDocument = Photo & Document;

@Schema({ timestamps: true })
export class Photo {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Task' })
  taskId?: Types.ObjectId;

  @Prop({ required: true })
  cloudinaryPublicId: string;

  @Prop({ required: true })
  url: string;

  @Prop()
  caption?: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploadedBy: Types.ObjectId;
}

export const PhotoSchema = SchemaFactory.createForClass(Photo);
PhotoSchema.index({ projectId: 1, taskId: 1, createdAt: -1 });
