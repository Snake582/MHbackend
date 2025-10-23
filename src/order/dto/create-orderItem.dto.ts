import { IsNumber, IsOptional, IsString } from 'class-validator';


export class OrderItemDto {
@IsNumber()
productId: number;


@IsNumber()
quantity: number;


@IsNumber()
prix: number;


@IsOptional()
@IsString()
image?: string;
}