import type { ICartRepository } from "../../../domain/repositories/cart-repository.js";
import type { IProductRepository } from "../../../domain/repositories/product-repository.js";
import { PriceTier } from "../../../domain/value-objects/pricing.js";
import { EntityNotFoundError } from "../../../domain/errors/domain-errors.js";
import type { Cart } from "../../../domain/entities/cart.js";

/**
 * Apply Tier Pricing Use Case
 * Triggered when cart items change — adjusts unit prices based on quantity tiers.
 */
export class ApplyTierPricingUseCase {
  constructor(
    private cartRepo: ICartRepository,
    private productRepo: IProductRepository
  ) {}

  async execute(cartId: string): Promise<Cart> {
    const cart = await this.cartRepo.findById(cartId);
    if (!cart) throw new EntityNotFoundError("Cart", cartId);

    // Gather price tiers for all products in cart
    const tiersByVariant = new Map<string, PriceTier[]>();

    for (const item of cart.items) {
      const product = await this.productRepo.findById(item.productId);
      if (product && product.priceTiers.length > 0) {
        tiersByVariant.set(item.variantId, product.priceTiers);
      }
    }

    // Apply tier pricing (domain logic in Cart entity)
    cart.applyTierPricing(tiersByVariant);

    // Persist updated cart
    await this.cartRepo.update(cart);

    return cart;
  }
}
