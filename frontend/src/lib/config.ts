/**
 * Backend-v2 API Client
 *
 * All methods match the backend-v2 API interface so the data layer
 * works seamlessly with the RobotixFunnel backend.
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:9000";

// ============================================================================
// Core fetch wrapper
// ============================================================================

type FetchOptions = {
  method?: string;
  body?: any;
  headers?: Record<string, string | null | undefined>;
  query?: Record<string, any>;
  next?: NextFetchRequestConfig;
  cache?: RequestCache;
};

async function apiFetch<T = any>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { method = "GET", body, headers = {}, query, ...rest } = options;

  let url = `${BACKEND_URL}${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(`${key}[]`, String(v)));
        } else {
          params.append(key, String(value));
        }
      }
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const fetchHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  for (const [k, v] of Object.entries(headers)) {
    if (v) fetchHeaders[k] = v;
  }

  const fetchOptions: RequestInit & { next?: NextFetchRequestConfig } = {
    method,
    headers: fetchHeaders,
    ...(rest as any),
  };

  if (body && method !== "GET") {
    fetchOptions.body = JSON.stringify(body);
  }

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({
      message: response.statusText,
    }));
    throw new Error(errorBody.message || `API error: ${response.status}`);
  }

  const text = await response.text();
  if (!text) return {} as T;

  try {
    return JSON.parse(text);
  } catch {
    // Some auth endpoints return a plain token string
    return text as unknown as T;
  }
}

// ============================================================================
// SDK-compatible client object
// ============================================================================

export const sdk = {
  client: {
    fetch: async <T = any>(
      path: string,
      options: {
        method?: string;
        body?: any;
        headers?: Record<string, string | null | undefined>;
        query?: Record<string, any>;
        next?: NextFetchRequestConfig;
        cache?: RequestCache;
      } = {}
    ): Promise<T> => {
      return apiFetch<T>(path, options);
    },
  },

  auth: {
    login: async (
      actorType: string,
      provider: string,
      body: { email: string; password: string }
    ): Promise<string> => {
      const result = await apiFetch<string | { token: string }>(
        `/auth/${actorType}/${provider}`,
        { method: "POST", body }
      );
      if (typeof result === "string") return result;
      return (result as any).token ?? result;
    },

    register: async (
      actorType: string,
      provider: string,
      body: { email: string; password: string }
    ): Promise<string> => {
      const result = await apiFetch<string | { token: string }>(
        `/auth/${actorType}/${provider}/register`,
        { method: "POST", body }
      );
      if (typeof result === "string") return result;
      return (result as any).token ?? result;
    },

    logout: async (): Promise<void> => {
      await apiFetch("/auth/session", { method: "DELETE" });
    },
  },

  store: {
    cart: {
      create: async (
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/carts", { method: "POST", body, query, headers });
      },

      retrieve: async (
        cartId: string,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}`, { query, headers });
      },

      update: async (
        cartId: string,
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}`, {
          method: "POST",
          body,
          query,
          headers,
        });
      },

      createLineItem: async (
        cartId: string,
        body: { variant_id: string; quantity: number },
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/line-items`, {
          method: "POST",
          body,
          headers,
        });
      },

      updateLineItem: async (
        cartId: string,
        lineId: string,
        body: { quantity: number },
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/line-items/${lineId}`, {
          method: "POST",
          body,
          headers,
        });
      },

      deleteLineItem: async (
        cartId: string,
        lineId: string,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/line-items/${lineId}`, {
          method: "DELETE",
          headers,
        });
      },

      addShippingMethod: async (
        cartId: string,
        body: { option_id: string },
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/shipping-methods`, {
          method: "POST",
          body,
          headers,
        });
      },

      complete: async (
        cartId: string,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/complete`, {
          method: "POST",
          headers,
        });
      },

      transferCart: async (
        cartId: string,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/carts/${cartId}/transfer`, {
          method: "POST",
          headers,
        });
      },
    },

    customer: {
      retrieve: async (
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/customers/me", { query, headers });
      },

      create: async (
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/customers", {
          method: "POST",
          body,
          headers,
        });
      },

      update: async (
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/customers/me", {
          method: "POST",
          body,
          headers,
        });
      },

      createAddress: async (
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/customers/me/addresses", {
          method: "POST",
          body,
          headers,
        });
      },

      updateAddress: async (
        addressId: string,
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/customers/me/addresses/${addressId}`, {
          method: "POST",
          body,
          headers,
        });
      },

      deleteAddress: async (
        addressId: string,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/customers/me/addresses/${addressId}`, {
          method: "DELETE",
          headers,
        });
      },
    },

    order: {
      retrieve: async (
        orderId: string,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/orders/${orderId}`, { query, headers });
      },

      list: async (
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/orders", { query, headers });
      },

      requestTransfer: async (
        orderId: string,
        body?: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/orders/${orderId}/transfer/request`, {
          method: "POST",
          body,
          query,
          headers,
        });
      },

      acceptTransfer: async (
        orderId: string,
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/orders/${orderId}/transfer/accept`, {
          method: "POST",
          body,
          headers,
        });
      },

      declineTransfer: async (
        orderId: string,
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch(`/store/orders/${orderId}/transfer/decline`, {
          method: "POST",
          body,
          headers,
        });
      },
    },

    product: {
      list: async (query?: Record<string, any>): Promise<any> => {
        return apiFetch("/store/products", { query });
      },

      retrieve: async (
        productId: string,
        query?: Record<string, any>
      ): Promise<any> => {
        return apiFetch(`/store/products/${productId}`, { query });
      },
    },

    region: {
      list: async (): Promise<any> => {
        return apiFetch("/store/regions");
      },

      retrieve: async (regionId: string): Promise<any> => {
        return apiFetch(`/store/regions/${regionId}`);
      },
    },

    collection: {
      list: async (query?: Record<string, any>): Promise<any> => {
        return apiFetch("/store/collections", { query });
      },

      retrieve: async (collectionId: string): Promise<any> => {
        return apiFetch(`/store/collections/${collectionId}`);
      },
    },

    fulfillment: {
      listShippingOptions: async (
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/shipping-options", { query, headers });
      },
    },

    payment: {
      listPaymentProviders: async (
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        return apiFetch("/store/payment-providers", { query, headers });
      },

      initiatePaymentSession: async (
        cart: any,
        body: any,
        query?: Record<string, any>,
        headers?: Record<string, string>
      ): Promise<any> => {
        const pcId = cart.payment_collection?.id;
        if (!pcId) throw new Error("No payment collection on cart");
        return apiFetch(
          `/store/payment-collections/${pcId}/payment-sessions`,
          {
            method: "POST",
            body,
            headers,
          }
        );
      },
    },
  },
};

export default sdk;
