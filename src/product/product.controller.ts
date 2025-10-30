import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/roles.decorator';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * 🆕 Créer un produit avec image Cloudinary (ADMIN uniquement)
   * - Envoie un body form-data : file (image) + title + description + prix
   */
  @Post('upload')
  @UseGuards(AuthGuard('jwt'))
  @Roles('admin')
  @UseInterceptors(FileInterceptor('file'))
  async createProductWithImage(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateProductDto,
  ) {
    return this.productService.createProductWithImage(file, dto);
  }

  /**
   * ✅ Créer un produit sans image
   * (utile pour test ou si l’image est déjà hébergée)
   */
  @Post()
  @UseGuards(AuthGuard('jwt'))
  @Roles('admin')
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }
/**
   @Post('seed')
  async seedProducts(@Body() products: CreateProductDto[]) {
    return this.productService.seedProducts(products);
  }
 */
  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(+id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id);
  }
}
