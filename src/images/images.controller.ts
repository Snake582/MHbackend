import { Controller, Post, UseInterceptors, UploadedFile, Get, Delete, Param } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageService } from './images.service';

@Controller('images')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.imageService.upload(file);
  }

  @Get()
  findAll() {
    return this.imageService.findAll();
  }

  @Delete(':publicId')
  delete(@Param('publicId') publicId: string) {
    return this.imageService.delete(publicId);
  }
}
