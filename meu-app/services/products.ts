const API_URL = 'https://fakestoreapi.com/products';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export type ProductInput = Omit<Product, 'id'>;

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`A requisição falhou (HTTP ${response.status}).`);
  }

  return response.json() as Promise<T>;
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(API_URL);
  return readResponse<Product[]>(response);
}

export async function createProduct(product: ProductInput): Promise<Product> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });

  return readResponse<Product>(response);
}

export async function updateProduct(id: number, product: ProductInput): Promise<Product> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });

  return readResponse<Product>(response);
}

export async function deleteProduct(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`A requisição falhou (HTTP ${response.status}).`);
  }
}
