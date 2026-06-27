import axios from "axios";

const API_URL = "http://localhost:9000";

async function verifyPaymentFlow() {
    try {
        console.log("1. Create Cart...");
        const cartRes = await axios.post(`${API_URL}/store/carts`, {
            region_id: "reg_default_ro", // Assuming this ID exists from seed
            currency_code: "RON"
        });
        const cartId = cartRes.data.cart.id;
        console.log("Cart Created:", cartId);

        console.log("2. Add Item...");
        // Need a variant ID. I'll fetch a product first.
        const productsRes = await axios.get(`${API_URL}/store/products?limit=1`);
        const product = productsRes.data.products[0];
        if (!product) throw new Error("No products found");

        // Fetch full product to get variant
        const productDetail = await axios.get(`${API_URL}/store/products/${product.id}`);
        const variantId = productDetail.data.product.variants[0].id;

        await axios.post(`${API_URL}/store/carts/${cartId}/line-items`, {
            variant_id: variantId,
            quantity: 1
        });
        console.log("Item Added");

        console.log("3. Create Payment Collection...");
        const pcRes = await axios.post(`${API_URL}/store/payment-collections`, {
            cart_id: cartId
        });
        const pcId = pcRes.data.payment_collection.id;
        console.log("Payment Collection Created:", pcId);

        console.log("4. Create Payment Session (Stripe)...");
        const sessionRes = await axios.post(`${API_URL}/store/payment-collections/${pcId}/payment-sessions`, {
            provider_id: "stripe"
        });
        console.log("Payment Session Created:", sessionRes.data);

        console.log("5. Sync Payment Collection...");
        const syncRes = await axios.get(`${API_URL}/store/payment-collections/${pcId}`);
        console.log("Payment Collection Synced:", syncRes.data.payment_collection.status);

        console.log("VERIFICATION SUCCESSFUL");

    } catch (error: any) {
        console.error("Verification Failed:", error.response?.data || error.message);
        process.exit(1);
    }
}

verifyPaymentFlow();
