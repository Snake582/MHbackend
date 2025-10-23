import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { ImageModule } from 'src/images/images.module';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), ImageModule],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
