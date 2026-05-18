export type UserRole = "admin" | "sales";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type LeadStatus = "New" | "Contacted" | "Qualified" | "Lost";
export type LeadSource = "Website" | "Instagram" | "Referral";

export type Lead = {
  _id: string;
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  owner: string;
  createdAt: string;
  updatedAt: string;
};

export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  meta?: ApiMeta;
  errors?: Array<{ path: string; message: string }>;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type LeadFilters = {
  status?: LeadStatus | "";
  source?: LeadSource | "";
  search?: string;
  sort: "latest" | "oldest";
  page: number;
};

export type LeadPayload = {
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
};

