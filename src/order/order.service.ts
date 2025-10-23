import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { User } from 'src/users/entities/user.entity';
import { Product } from 'src/product/entities/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto, OrderStatus } from './dto/update-order.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  /**
   * 🛍️ Créer une nouvelle commande
   */
  async create(createOrderDto: CreateOrderDto, userId: number): Promise<Order> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Utilisateur ${userId} introuvable`);

    // Créer une commande initiale (sans total)
    const order = this.orderRepository.create({
      user,
      total: 0,
      status: OrderStatus.PENDING,
    });
    const savedOrder = await this.orderRepository.save(order);

    let total = 0;
    const orderItems: OrderItem[] = [];

    // Boucle sur chaque produit de la commande
    for (const itemDto of createOrderDto.items) {
      const product = await this.productRepository.findOne({ where: { id: itemDto.productId } });
      if (!product) throw new NotFoundException(`Produit ${itemDto.productId} introuvable`);

      const prix = product.prix;
      const quantity = itemDto.quantity;

      total += prix * quantity;

      const orderItem = this.orderItemRepository.create({
        order: savedOrder,
        product,
        quantity,
        prix,
      });

      await this.orderItemRepository.save(orderItem);
      orderItems.push(orderItem);
    }

    // Mettre à jour le total
    savedOrder.total = total;
    await this.orderRepository.save(savedOrder);

    // Retourner la commande complète avec relations
    const completeOrder = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['user', 'items', 'items.product'],
    });
    if (!completeOrder) throw new NotFoundException(`Commande ${savedOrder.id} introuvable`);
    return completeOrder;
  }

  /**
   * 📦 Récupérer toutes les commandes
   * Si userId est fourni → commandes de l'utilisateur
   * Sinon → toutes les commandes (admin)
   */
  async findAll(userId?: number): Promise<Order[]> {
    const where = userId ? { user: { id: userId } } : {};
    return this.orderRepository.find({
      where,
      relations: ['user', 'items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * 🔍 Récupérer une commande par ID
   */
  async findOne(id: number, userId?: number, isAdmin = false): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'items', 'items.product'],
    });

    if (!order) throw new NotFoundException(`Commande ${id} introuvable`);

    if (!isAdmin && order.user.id !== userId) {
      throw new ForbiddenException(`Accès refusé à cette commande`);
    }

    return order;
  }

  /**
   * 🔁 Mettre à jour une commande (statut)
   */
  async update(id: number, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Commande ${id} introuvable`);

    if (updateOrderDto.status) {
      order.status = updateOrderDto.status;
    }

    await this.orderRepository.save(order);
    return this.findOne(order.id, undefined, true);
  }

  /**
   * ❌ Supprimer une commande et ses items
   */
  async remove(id: number): Promise<{ message: string }> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) throw new NotFoundException(`Commande ${id} introuvable`);

    // Supprimer d'abord les items
    await this.orderItemRepository.remove(order.items);
    await this.orderRepository.remove(order);

    return { message: `Commande ${id} supprimée avec succès` };
  }
}
