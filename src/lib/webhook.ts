import { Product } from '../types';
import { auth } from './firebase';

export interface AddProductPayload {
  id?: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  description: string;
  image: string;
  images?: string[];
  productLink?: string;
  rating?: number;
  reviewsCount?: number;
  availability?: string;
  occasion?: string;
  specifications?: Record<string, string>;
}

/**
 * Sends product data to the n8n Production Webhook via the server proxy endpoint.
 * Keeps webhook credentials strictly server-side, attaches Firebase ID token when signed in,
 * and enforces a 12s request timeout.
 */
export async function sendProductToN8nWebhook(
  productData: AddProductPayload | Partial<Product>,
  authToken?: string,
  adminSessionToken?: string | null
): Promise<{
  success: boolean;
  status: number;
  data: any;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    let firebaseIdToken: string | undefined;
    if (auth.currentUser) {
      try {
        firebaseIdToken = await auth.currentUser.getIdToken();
      } catch {
        // Proceed cleanly without ID token if token refresh is unavailable
      }
    }

    const response = await fetch('/api/add-product', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(firebaseIdToken ? { Authorization: `Bearer ${firebaseIdToken}` } : {}),
        ...(adminSessionToken ? { 'X-Admin-Token': adminSessionToken } : {}),
        ...(authToken ? { 'x-auth-token': authToken } : {}),
      },
      body: JSON.stringify(productData),
    });

    const text = await response.text();
    let result: any;
    try {
      result = JSON.parse(text);
    } catch {
      result = {
        success: response.ok,
        status: response.status,
        data: { message: text.slice(0, 200) || response.statusText },
      };
    }

    return {
      success: Boolean(result?.success),
      status: Number(result?.status) || response.status,
      data: result?.data ?? result,
    };
  } finally {
    clearTimeout(timeout);
  }
}
