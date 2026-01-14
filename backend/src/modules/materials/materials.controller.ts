import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MaterialsService } from './materials.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/schemas/user.schema';

@Controller('projects/:projectId/materials')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Post()
  @Roles(UserRole.CONTRACTOR)
  create(
    @Param('projectId') projectId: string,
    @Body() createMaterialDto: CreateMaterialDto,
    @CurrentUser() user: any,
  ) {
    return this.materialsService.create(projectId, createMaterialDto, user.id);
  }

  @Get()
  findAll(@Param('projectId') projectId: string, @CurrentUser() user: any) {
    return this.materialsService.findAll(projectId, user.id, user.role);
  }

  @Get(':id')
  findOne(
    @Param('id') materialId: string,
    @CurrentUser() user: any,
  ) {
    return this.materialsService.findOne(materialId, user.id, user.role);
  }

  @Patch(':id')
  @Roles(UserRole.CONTRACTOR)
  update(
    @Param('id') materialId: string,
    @Body() updateData: Partial<CreateMaterialDto>,
    @CurrentUser() user: any,
  ) {
    return this.materialsService.update(materialId, updateData, user.id);
  }

  @Post('tx')
  @Roles(UserRole.CONTRACTOR)
  createTransaction(
    @Param('projectId') projectId: string,
    @Body() createTransactionDto: CreateTransactionDto,
    @CurrentUser() user: any,
  ) {
    return this.materialsService.createTransaction(
      projectId,
      createTransactionDto,
      user.id,
    );
  }

  @Get('tx')
  getTransactions(
    @Param('projectId') projectId: string,
    @Query('materialId') materialId?: string,
    @CurrentUser() user?: any,
  ) {
    return this.materialsService.getTransactions(
      projectId,
      materialId,
      user?.id,
      user?.role,
    );
  }
}
