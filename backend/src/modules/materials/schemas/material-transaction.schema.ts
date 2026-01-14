import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MaterialTransactionDocument = MaterialTransaction & Document;

export enum TransactionType {
  IN = 'IN',
  OUT = 'OUT',
}

@Schema({ timestamps: true })
export class MaterialTransaction {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Material', required: true, index: true })
  materialId: Types.ObjectId;

  @Prop({
    type: String,
    enum: TransactionType,
    required: true,
  })
  type: TransactionType;

  @Prop({ type: Number, required: true })
  qty: number;

  @Prop({ type: Types.ObjectId, ref: 'Task' })
  taskId?: Types.ObjectId;

  @Prop()
  note?: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;
}

export const MaterialTransactionSchema =
  SchemaFactory.createForClass(MaterialTransaction);
MaterialTransactionSchema.index({ projectId: 1, materialId: 1, createdAt: -1 });
