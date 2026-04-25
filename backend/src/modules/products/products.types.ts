export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_active: boolean;
  category_id: string;
  categories?: {
    name: string;
    slug: string;
  }[];
}

export interface ProductQuery {
  search?: string;
  category?: string;
}
