import { nanoid } from "nanoid";
import type { IOrderRepository } from "../../../domain/repositories/order-repository.js";
import type { IProductRepository } from "../../../domain/repositories/product-repository.js";
import type { IInvoiceRepository } from "../../../domain/repositories/invoice-repository.js";
import type { EventBus } from "../../services/event-bus.js";
import { Order, OrderItem } from "../../../domain/entities/order.js";
import { Address } from "../../../domain/value-objects/address.js";
import { AWBNumber } from "../../../domain/value-objects/pricing.js";
import {
  OrderPlacedEvent,
  OrderCompletedEvent,
} from "../../../domain/events/domain-events.js";
import { EntityNotFoundError } from "../../../domain/errors/domain-errors.js";
import { WarehouseZoneClassifier } from "../../../domain/services/warehouse-zone-classifier.js";
import type { WarehouseClient, WarehouseOrderItem } from "../../../infrastructure/external/warehouse/warehouse-client.js";
import type { CreateOrderDTO, WarehouseCallbackDTO } from "../../dtos/index.js";
import { CreateInvoiceUseCase } from "../invoices/create-invoice.js";
import { config } from "../../../config/index.js";

export class PlaceOrderUseCase {
  constructor(
    private orderRepo: IOrderRepository,
    private productRepo: IProductRepository,
    private eventBus: EventBus,
    private warehouseClient: WarehouseClient
  ) {}

  async execute(dto: CreateOrderDTO): Promise<Order> {
    const orderId = `order_${nanoid(12)}`;
    const displayId = await this.orderRepo.getNextDisplayId();

    // Resolve products/variants and build order items
    const items: OrderItem[] = [];
    const warehouseItems: WarehouseOrderItem[] = [];

    for (const itemDto of dto.items) {
      const variant = await this.productRepo.findVariantById(itemDto.variantId);
      if (!variant) throw new EntityNotFoundError("ProductVariant", itemDto.variantId);

      const product = await this.productRepo.findById(itemDto.productId);
      if (!product) throw new EntityNotFoundError("Product", itemDto.productId);

      const orderItem = new OrderItem({
        id: `oi_${nanoid(12)}`,
        orderId,
        productId: itemDto.productId,
        variantId: itemDto.variantId,
        title: product.title,
        description: product.description,
        thumbnail: product.thumbnail,
        quantity: itemDto.quantity,
        unitPrice: variant.price,
        taxRate: 0.19,
      });

      items.push(orderItem);

      // Classify for warehouse
      const zone = WarehouseZoneClassifier.classify(
        product.title,
        null // category name would need a lookup
      );
      warehouseItems.push({
        productId: itemDto.productId,
        title: product.title,
        quantity: itemDto.quantity,
        zone,
      });
    }

    // Build order
    const order = new Order({
      id: orderId,
      displayId,
      customerId: dto.customerId,
      email: dto.email,
      currencyCode: dto.currencyCode ?? "RON",
      shippingAddress: dto.shippingAddress
        ? Address.create(dto.shippingAddress)
        : null,
      billingAddress: dto.billingAddress
        ? Address.create(dto.billingAddress)
        : null,
      items,
      salesChannelId: dto.salesChannelId,
      notes: dto.notes,
    });

    order.calculateTotals();
    order.confirm();

    // Persist
    await this.orderRepo.save(order);

    // Emit domain event
    await this.eventBus.emit(
      new OrderPlacedEvent(orderId, dto.customerId, dto.email, order.total)
    );

    // Send to warehouse (non-blocking)
    try {
      await this.warehouseClient.sendOrder({
        orderId,
        items: warehouseItems,
        callbackUrl: `${config.backend.url}/webhooks/warehouse-callback`,
      });
    } catch (error) {
      console.error("[PlaceOrder] Warehouse dispatch failed:", error);
      // Non-blocking: order still proceeds
    }

    return order;
  }
}

export class ProcessWarehouseCallbackUseCase {
  constructor(
    private orderRepo: IOrderRepository,
    private createInvoice: CreateInvoiceUseCase,
    private eventBus: EventBus
  ) {}

  async execute(dto: WarehouseCallbackDTO): Promise<void> {
    const order = await this.orderRepo.findById(dto.orderId);
    if (!order) {
      throw new EntityNotFoundError("Order", dto.orderId);
    }

    if (dto.status === "COMPLETED") {
      // Fulfill order
      order.fulfill();

      // Generate AWB tracking number
      const awb = AWBNumber.generate();
      order.ship(awb.value);

      // Mark completed
      order.complete();

      await this.orderRepo.save(order);

      // Generate invoice from order data
      try {
        await this.createInvoice.execute({
          orderId: order.id,
          customerId: order.customerId,
          customerEmail: order.email,
          billingAddress: order.billingAddress
            ? {
                firstName: order.billingAddress.firstName,
                lastName: order.billingAddress.lastName,
                company: order.billingAddress.company ?? undefined,
                address1: order.billingAddress.address1,
                address2: order.billingAddress.address2 ?? undefined,
                city: order.billingAddress.city,
                postalCode: order.billingAddress.postalCode,
                province: order.billingAddress.province ?? undefined,
                countryCode: order.billingAddress.countryCode,
                phone: order.billingAddress.phone ?? undefined,
                isCompany: order.billingAddress.isCompany,
                companyCui: order.billingAddress.companyCui ?? undefined,
                companyRegistrationNumber:
                  order.billingAddress.companyRegistrationNumber ?? undefined,
              }
            : {
                firstName: "",
                lastName: "",
                address1: "",
                city: "",
                postalCode: "",
                countryCode: "RO",
              },
          // Convert from bani to RON for invoice
          subtotal: order.subtotal / 100,
          discountTotal: order.discountTotal / 100,
          shippingTotal: order.shippingTotal / 100,
          taxTotal: order.taxTotal / 100,
          total: order.total / 100,
          items: order.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            title: item.title,
            description: item.description ?? undefined,
            thumbnail: item.thumbnail ?? undefined,
            quantity: item.quantity,
            unitPrice: item.unitPrice / 100,
            discount: item.discount / 100,
            taxRate: item.taxRate,
          })),
        });
      } catch (error) {
        console.error("[WarehouseCallback] Invoice generation failed:", error);
      }

      await this.eventBus.emit(new OrderCompletedEvent(order.id));
    } else if (dto.status === "FAILED") {
      // Handle failure — could retry or notify admin
      order.metadata.warehouseError = dto.details;
      await this.orderRepo.save(order);
    }
    // IN_PROGRESS — no action needed, just acknowledge
  }
}
