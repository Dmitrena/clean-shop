import { Inject, Injectable } from '@nestjs/common';
import { OrderRepositoryPort } from '../../domain/ports/order.repository.port';
import { DRIZZLE } from '../../../shared/infrastructure/db/postgres/drizzle.provider';
import type { DrizzleDB } from '../../../shared/infrastructure/db/postgres/drizzle.provider';
import { Order } from '../../domain/entities/order.entity';
import {
  orderItems,
  orders,
} from '../../../shared/infrastructure/db/postgres/schema';
import { OrderItem } from '../../domain/entities/order-item.entity';

@Injectable()
export class DrizzleOrderRepository implements OrderRepositoryPort {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

  async save(order: Order): Promise<void> {
    const orderRow = DrizzleOrderRepository.toOrderPersistence(order);
    const itemsRows = order.items.map((item) =>
      DrizzleOrderRepository.toItemPersistence(item, order.id.getValue()),
    );

    await this.db
      .insert(orders)
      .values(orderRow)
      .onConflictDoUpdate({
        target: orders.id,
        set: {
          status: orderRow.status,
          totalAmount: orderRow.totalAmount,
          totalCurrency: orderRow.totalCurrency,
          shippingStreet: orderRow.shippingStreet,
          shippingCity: orderRow.shippingCity,
          shippingState: orderRow.shippingState,
          shippingZipCode: orderRow.shippingZipCode,
          shippingCountry: orderRow.shippingCountry,
          trackingNumber: orderRow.trackingNumber,
          notes: orderRow.notes,
          updatedAt: orderRow.updatedAt,
        },
      });
  }

  private static toOrderPersistence(order: Order): typeof orders.$inferSelect {
    const total = order.getTotal();

    return {
      id: order.id.toString(),
      customerId: order.customerId,
      status: order.status.getValue(),
      totalAmount: total.toCents(),
      totalCurrency: total.getCurrency(),
      shippingStreet: order.shippingAddress.street,
      shippingCity: order.shippingAddress.city,
      shippingState: order.shippingAddress.state,
      shippingZipCode: order.shippingAddress.zipCode,
      shippingCountry: order.shippingAddress.country,
      trackingNumber: order.trackingNumber,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  private static toItemPersistence(
    item: OrderItem,
    orderId: string,
  ): typeof orderItems.$inferSelect {
    return {
      id: item.getId().getValue(),
      orderId,
      productId: item.productId,
      productName: item.productName,
      unitPriceAmount: item.unitPrice.toCents(),
      unitPriceCurrency: item.unitPrice.getCurrency(),
      quantity: item.quantity,
      discountAmount: item.discount?.toCents() ?? null,
      discountCurrency: item.discount?.getCurrency() ?? null,
      createdAt: new Date(),
    };
  }
}
