export interface User {
  id: string;
  email: string;
  role?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
  user?: User;
}

export interface Member {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  birth_date?: string | null;
  registration_date: string;
  created_at?: string | null;
}

export interface Subscription {
  id: string;
  member_id: string;
  plan_type: string;
  total_sessions?: number | null;
  remaining_sessions: number;
  purchase_date: string;
  is_active: boolean;
  created_at?: string | null;
}

export interface SessionLog {
  id: string;
  member_id: string;
  subscription_id?: string | null;
  date: string;
  time: string;
  duration: number;
  created_at?: string | null;
}

export interface MemberDetail extends Member {
  active_subscriptions: Subscription[];
  session_history: SessionLog[];
}

export interface MemberCreatePayload {
  first_name: string;
  last_name: string;
  phone: string;
  birth_date?: string | null;
  registration_date?: string | null;
}

export interface MemberUpdatePayload {
  first_name?: string;
  last_name?: string;
  phone?: string;
  birth_date?: string | null;
  registration_date?: string | null;
}

export interface SubscriptionCreatePayload {
  member_id: string;
  plan_type: string;
  total_sessions?: number | null;
  remaining_sessions?: number | null;
  purchase_date?: string | null;
  is_active?: boolean;
}

export interface CheckInPayload {
  member_id: string;
  duration?: number;
  date?: string;
  time?: string;
}
