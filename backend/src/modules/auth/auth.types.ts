export type Role = "admin" | "customer";

export interface User {
  id: string;
  email: string;
}

export interface Profile {
  id: string;
  name: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
  profile: Profile;
}
