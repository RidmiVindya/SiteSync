import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TaskAssignmentDocument = TaskAssignment & Document;

export enum AcceptanceStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

@Schema({ timestamps: true })
export class TaskAssignment {
  @Prop({ type: Types.ObjectId, ref: 'Task', required: true, index: true })
  taskId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  workerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  assignedBy: Types.ObjectId;

  @Prop({ type: Date })
  startDate?: Date;

  @Prop({ type: Date })
  deadline?: Date;

  @Prop({
    type: String,
    enum: AcceptanceStatus,
    default: AcceptanceStatus.PENDING,
  })
  acceptanceStatus: AcceptanceStatus;

  @Prop({ type: Date })
  acceptedAt?: Date;

  @Prop({ type: Date })
  rejectedAt?: Date;

  @Prop()
  reason?: string;
}

export const TaskAssignmentSchema =
  SchemaFactory.createForClass(TaskAssignment);
TaskAssignmentSchema.index({ taskId: 1, workerId: 1 });
TaskAssignmentSchema.index({ acceptanceStatus: 1 });
