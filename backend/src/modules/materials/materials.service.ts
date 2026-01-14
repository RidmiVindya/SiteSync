import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Material, MaterialDocument } from './schemas/material.schema';
import {
  MaterialTransaction,
  MaterialTransactionDocument,
  TransactionType,
} from './schemas/material-transaction.schema';
import { CreateMaterialDto } from './dto/create-material.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ProjectsService } from '../projects/projects.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class MaterialsService {
  constructor(
    @InjectModel(Material.name) private materialModel: Model<MaterialDocument>,
    @InjectModel(MaterialTransaction.name)
    private transactionModel: Model<MaterialTransactionDocument>,
    private projectsService: ProjectsService,
  ) {}

  async create(projectId: string, createMaterialDto: CreateMaterialDto, userId: string) {
    await this.projectsService.findOne(projectId, userId, UserRole.CONTRACTOR);

    const material = new this.materialModel({
      ...createMaterialDto,
      projectId,
      currentStock: 0,
    });

    return material.save();
  }

  async findAll(projectId: string, userId: string, userRole: UserRole) {
    await this.projectsService.findOne(projectId, userId, userRole);

    return this.materialModel.find({ projectId }).exec();
  }

  async findOne(materialId: string, userId: string, userRole: UserRole) {
    const material = await this.materialModel.findById(materialId).exec();
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    await this.projectsService.findOne(
      material.projectId.toString(),
      userId,
      userRole,
    );

    return material;
  }

  async update(
    materialId: string,
    updateData: Partial<CreateMaterialDto>,
    userId: string,
  ) {
    const material = await this.materialModel.findById(materialId).exec();
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    await this.projectsService.findOne(
      material.projectId.toString(),
      userId,
      UserRole.CONTRACTOR,
    );

    Object.assign(material, updateData);
    return material.save();
  }

  async createTransaction(
    projectId: string,
    createTransactionDto: CreateTransactionDto,
    userId: string,
  ) {
    await this.projectsService.findOne(projectId, userId, UserRole.CONTRACTOR);

    const material = await this.materialModel
      .findById(createTransactionDto.materialId)
      .exec();
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    if (material.projectId.toString() !== projectId) {
      throw new BadRequestException('Material does not belong to this project');
    }

    // Validate OUT transaction
    if (
      createTransactionDto.type === TransactionType.OUT &&
      material.currentStock < createTransactionDto.qty
    ) {
      throw new BadRequestException('Insufficient stock');
    }

    // Create transaction
    const transaction = new this.transactionModel({
      ...createTransactionDto,
      projectId,
      createdBy: userId,
      taskId: createTransactionDto.taskId || undefined,
    });

    await transaction.save();

    // Update stock
    if (createTransactionDto.type === TransactionType.IN) {
      material.currentStock += createTransactionDto.qty;
    } else {
      material.currentStock -= createTransactionDto.qty;
    }

    await material.save();

    return transaction;
  }

  async getTransactions(
    projectId: string,
    materialId?: string,
    userId?: string,
    userRole?: UserRole,
  ) {
    if (userId && userRole) {
      await this.projectsService.findOne(projectId, userId, userRole);
    }

    const query: any = { projectId };
    if (materialId) {
      query.materialId = materialId;
    }

    return this.transactionModel
      .find(query)
      .populate('materialId', 'name unit')
      .populate('taskId', 'title')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }
}
