
export enum OrderStatus {
  PENDING = 'قيد الانتظار',
  ASSIGNED = 'تم التعيين',
  IN_PROGRESS = 'قيد التنفيذ',
  COMPLETED = 'مكتمل',
  CANCELLED = 'ملغي'
}

export enum UserRole {
  CUSTOMER = 'عميل',
  TECHNICIAN = 'فني',
  ADMIN = 'مدير'
}

export interface ServiceOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  location: { lat: number; lng: number };
  problemDescription: string;
  serviceType: string;
  needsSpareParts: boolean;
  sparePartsDetails?: string; 
  media?: {
    url: string;
    type: 'image' | 'video';
  };
  appointmentDate: string;
  status: OrderStatus;
  price: number;
  isPaid: boolean; 
  paymentMethod?: string;
  rating?: number;
  technicianId?: string;
  receivedAt?: string; 
  createdAt: string;
  techNotes?: string; // ملاحظات الفني بعد إتمام المهمة
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  rating: number;
  completedJobs: number;
  isActive: boolean;
  accessCode: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  orderId: string;
  timestamp: string;
  type: 'assignment' | 'info';
}

export interface AppState {
  orders: ServiceOrder[];
  technicians: Technician[];
}
