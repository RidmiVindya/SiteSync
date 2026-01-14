import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MaterialDocument = Material & Document;

@Schema({ timestamps: true })
export class Material {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true })
  projectId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  unit: string; // e.g., "kg", "pieces", "liters", "meters"

  @Prop({ type: Number, default: 0 })
  currentStock: number;
}

export const MaterialSchema = SchemaFactory.createForClass(Material);
MaterialSchema.index({ projectId: 1 });
