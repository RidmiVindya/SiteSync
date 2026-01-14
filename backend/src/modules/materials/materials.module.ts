import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MaterialsService } from './materials.service';
import { MaterialsController } from './materials.controller';
import { Material, MaterialSchema } from './schemas/material.schema';
import {
  MaterialTransaction,
  MaterialTransactionSchema,
} from './schemas/material-transaction.schema';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Material.name, schema: MaterialSchema },
      { name: MaterialTransaction.name, schema: MaterialTransactionSchema },
    ]),
    ProjectsModule,
  ],
  controllers: [MaterialsController],
  providers: [MaterialsService],
  exports: [MaterialsService],
})
export class MaterialsModule {}
