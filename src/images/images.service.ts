import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { Image } from './entities/image.entity';

@Injectable()
export class ImageService {
  constructor(
    private readonly cloudinaryService: CloudinaryService,
    @InjectRepository(Image) private readonly imageRepo: Repository<Image>,
  ) {}

  async upload(file: Express.Multer.File): Promise<Image> {
    if (!file) {
      throw new HttpException('Aucun fichier fourni', HttpStatus.BAD_REQUEST);
    }

    const result = await this.cloudinaryService.uploadImage(file);

    const image = this.imageRepo.create({
      url: result.secure_url,
      publicId: result.public_id,
    });

    return this.imageRepo.save(image);
  }

  findAll(): Promise<Image[]> {
    return this.imageRepo.find();
  }

  async delete(publicId: string): Promise<{ message: string }> {
    const deletion = await this.cloudinaryService.deleteImage(publicId);

    if (deletion.result !== 'ok' && deletion.result !== 'not found') {
      throw new HttpException(
        `Échec de suppression sur Cloudinary : ${deletion.result}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const image = await this.imageRepo.findOne({ where: { publicId } });
    if (image) await this.imageRepo.remove(image);

    return { message: `Image ${publicId} supprimée avec succès` };
  }
}
