import Stripe from "stripe";
import { config } from "../../config/index.js";

export class StripeService {
    private stripe: Stripe;

    constructor() {
        this.stripe = new Stripe(config.stripe.secretKey, {
            apiVersion: "2026-01-28.clover" as any, // Cast to any to avoid type issues if minor mismatch, but string matches
            typescript: true,
        });
    }

    async createPaymentIntent(
        amount: number,
        currency: string,
        metadata: Record<string, string> = {}
    ): Promise<Stripe.PaymentIntent> {
        if (config.stripe.secretKey.includes("placeholder")) {
            console.warn("Using Mock Stripe Implementation due to placeholder key");
            return {
                id: `pi_mock_${Date.now()}`,
                client_secret: `secret_mock_${Date.now()}`,
                amount,
                currency,
                status: "requires_payment_method",
                metadata,
                created: Math.floor(Date.now() / 1000),
                livemode: false,
                object: "payment_intent",
            } as any;
        }

        return this.stripe.paymentIntents.create({
            amount,
            currency,
            metadata,
            automatic_payment_methods: {
                enabled: true,
            },
        });
    }

    async retrievePaymentIntent(id: string): Promise<Stripe.PaymentIntent> {
        if (config.stripe.secretKey.includes("placeholder")) {
            return {
                id,
                client_secret: `secret_mock_retrieved`,
                amount: 1000,
                currency: "ron",
                status: "requires_payment_method",
                created: Math.floor(Date.now() / 1000),
                livemode: false,
                object: "payment_intent",
                metadata: {},
                automatic_payment_methods: { enabled: true },
            } as any;
        }
        return this.stripe.paymentIntents.retrieve(id);
    }

    async updatePaymentIntent(
        id: string,
        data: Stripe.PaymentIntentUpdateParams
    ): Promise<Stripe.PaymentIntent> {
        return this.stripe.paymentIntents.update(id, data);
    }
}
