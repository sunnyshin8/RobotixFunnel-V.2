import { nanoid } from "nanoid";
import type { IInvoiceRepository } from "../../../domain/repositories/invoice-repository.js";
import type { EventBus } from "../../services/event-bus.js";
import { Invoice, InvoiceItem } from "../../../domain/entities/invoice.js";
import { Address } from "../../../domain/value-objects/address.js";
import { InvoiceGeneratedEvent } from "../../../domain/events/domain-events.js";
import { InvoiceAlreadyExistsError } from "../../../domain/errors/domain-errors.js";
import type { CreateInvoiceDTO } from "../../dtos/index.js";

export class CreateInvoiceUseCase {
  constructor(
    private invoiceRepo: IInvoiceRepository,
    private eventBus: EventBus
  ) {}

  async execute(dto: CreateInvoiceDTO): Promise<Invoice> {
    // Check for duplicate invoice
    const existing = await this.invoiceRepo.findByOrderId(dto.orderId);
    if (existing) {
      throw new InvoiceAlreadyExistsError(dto.orderId);
    }

    // Generate invoice number
    const invoiceNumber = await this.invoiceRepo.generateInvoiceNumber();

    // Build billing address
    const billingAddress = Address.create({
      firstName: dto.billingAddress.firstName,
      lastName: dto.billingAddress.lastName,
      company: dto.billingAddress.company,
      address1: dto.billingAddress.address1,
      address2: dto.billingAddress.address2,
      city: dto.billingAddress.city,
      postalCode: dto.billingAddress.postalCode,
      province: dto.billingAddress.province,
      countryCode: dto.billingAddress.countryCode,
      phone: dto.billingAddress.phone,
      isCompany: dto.billingAddress.isCompany,
      companyCui: dto.billingAddress.companyCui,
      companyRegistrationNumber: dto.billingAddress.companyRegistrationNumber,
    });

    const invoiceId = `inv_${nanoid(12)}`;

    // Create invoice items
    const items = dto.items.map(
      (itemDto) =>
        new InvoiceItem({
          id: `invi_${nanoid(12)}`,
          invoiceId,
          productId: itemDto.productId,
          variantId: itemDto.variantId,
          title: itemDto.title,
          description: itemDto.description,
          thumbnail: itemDto.thumbnail,
          quantity: itemDto.quantity,
          unitPrice: itemDto.unitPrice,
          discount: itemDto.discount ?? 0,
          taxRate: itemDto.taxRate ?? 0.19,
        })
    );

    // Create invoice entity
    const invoice = new Invoice({
      id: invoiceId,
      orderId: dto.orderId,
      customerId: dto.customerId,
      invoiceNumber,
      status: "paid",
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      billingAddress,
      currencyCode: dto.currencyCode ?? "RON",
      subtotal: dto.subtotal,
      discountTotal: dto.discountTotal ?? 0,
      shippingTotal: dto.shippingTotal ?? 0,
      taxTotal: dto.taxTotal ?? 0,
      total: dto.total,
      notes: dto.notes,
      items,
    });

    // Persist
    await this.invoiceRepo.save(invoice);

    // Emit domain event
    await this.eventBus.emit(
      new InvoiceGeneratedEvent(invoiceId, dto.orderId, invoiceNumber)
    );

    return invoice;
  }
}
