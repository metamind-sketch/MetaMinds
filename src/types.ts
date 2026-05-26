export type ProductType = 'ebook' | 'course' | 'template' | 'bundle';

export interface Product {
  id: string;
  type: ProductType;
  title: string;
  description: string;
  author: string;
  price: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  salesCount: number;
  fileSize?: string;
  pages?: number;
  duration?: string;
  tags: string[];
  createdAt: string;
  isActive: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: {
    productId: string;
    title: string;
    price: number;
    quantity: number;
    downloadUrl: string;
    licenseKey: string;
  }[];
  totalAmount: number;
  paymentId: string;
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalSales: number;
  totalProducts: number;
  ebookSales: number;
  courseSales: number;
  salesByDate: { date: string; amount: number }[];
}
