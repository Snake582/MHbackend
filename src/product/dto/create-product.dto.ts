import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateProductDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  prix: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
