export type BusinessStatus = 'pending' | 'in_review' | 'approved' | 'rejected';

export type UserRole = 'admin' | 'viewer';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Business {
  id: string;
  name: string;
  country: string;
  industry: string;
  taxId: string;
  hasRequiredDocument: boolean;
  riskScore: number;
  status: BusinessStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  businessId: string;
  name: string;
  documentType: string;
  mimeType: string;
  url: string;
  createdAt: string;
}

export interface StatusTimelineEntry {
  id: string;
  previousStatus: BusinessStatus | null;
  newStatus: BusinessStatus;
  note?: string;
  changedAt: string;
  changedBy?: {
    email: string;
    role: UserRole;
  };
}

export interface BusinessDetail extends Business {
  documents: Document[];
  statusHistory: StatusTimelineEntry[];
}

export interface PaginatedBusinesses {
  data: Business[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BusinessFilters {
  page: number;
  limit: number;
  name?: string;
  status?: BusinessStatus | '';
  country?: string;
}

export interface DynamicFieldOption {
  label: string;
  value: string;
}

export interface DynamicFieldSchema {
  type: 'text' | 'select' | 'textarea' | 'checkbox';
  label: string;
  name: string;
  required: boolean;
  placeholder?: string;
  options?: DynamicFieldOption[];
}
