// src/order/dto/checkout.dto.ts
import { IsArray, IsInt, IsNotEmpty, Min } from 'class-validator';

export class CheckoutItemDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  quantity: number;

  // Optionnel : pour gérer les tailles
  taille?: string;
}

export class CheckoutDto {
  @IsArray()
  @IsNotEmpty({ message: 'La liste des produits ne peut pas être vide.' })
  items: CheckoutItemDto[];
}
