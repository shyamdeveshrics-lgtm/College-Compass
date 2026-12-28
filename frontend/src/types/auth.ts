export type AccountCategory = 'student' | 'admin';

export type AlertVariant = 'error' | 'warning' | 'success' | 'info';

export interface AuthAlertState {
  variant: AlertVariant;
  title: string;
  message: string;
}

export interface LoginFormErrors {
  category?: string;
  username?: string;
  password?: string;
}

export type PrototypeState =
  | 'default'
  | 'student'
  | 'admin'
  | 'empty'
  | 'invalid'
  | 'mismatch'
  | 'loading'
  | 'success'
  | 'logout';
