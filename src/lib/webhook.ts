import { Product } from '../types';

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
  [key: string]: any;
}

/**
 * Sends product data to the n8n Production Webhook via the server proxy endpoint.
 * This keeps GitHub tokens, webhook secrets, and private credentials strictly server-side
 * and completely out of the frontend bundle.
 */
export async function sendProductToN8nWebhook(
  productData: AddProductPayload | Partial<Product>,
  authToken?: string
): Promise<{
  success: boolean;
  status: number;
  data: any;
}> {
  try {
    const response = await fetch('/api/add-product', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { 'x-auth-token': authToken } : {})
      },
      body: JSON.stringify(productData),
    });

    const result = await response.json();
    return result;
  } catch (err: any) {
    console.error('Failed to dispatch product to n8n webhook:', err);
    throw err;
  }
}
