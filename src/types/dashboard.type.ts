export interface DashboardStats {
  date: string;
  sales: {
    total: number;
    count: number;
    profit: number;
  };
  services: {
    total: number;
    count: number;
    commissions: number;
  };
  purchases: {
    total: number;
    count: number;
  };
  globalTotal: number;
}

export type MovementType = 'SALE' | 'SERVICE' | 'PURCHASE';

export interface DashboardMovement {
  id: string;
  type: MovementType;
  title: string;
  description: string;
  amount: number;
  date: string;
}