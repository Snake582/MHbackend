import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ImageService } from 'src/images/images.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly imageService: ImageService,
  ) {}

  async create(dto: CreateProductDto) {
    const product = this.productRepo.create(dto);
    return this.productRepo.save(product);
  }
/** 
  async seedProducts(products: CreateProductDto[]) {
    await this.productRepo.save(products);
    return { message: 'Produits enregistrés avec succès !' };
  }
*/
  async createProductWithImage(
    file: Express.Multer.File,
    dto: CreateProductDto,
  ) {
    const image = await this.imageService.upload(file);

    const product = this.productRepo.create({
      ...dto,
      imageUrl: image.url,
    });

    return this.productRepo.save(product);
  }

  findAll() {
    return this.productRepo.find();
  }

  findOne(id: number) {
    return this.productRepo.findOneBy({ id });
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.productRepo.update(id, dto);
    return this.findOne(id);
  }

  remove(id: number) {
    return this.productRepo.delete(id);
  }
}
