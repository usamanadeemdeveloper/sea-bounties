export interface AdminTeamMember {
  id: string;
  email: string;
  fullName: string | null;
  provider: string;
  isAdmin: boolean;
  isOwner: boolean;
  lastSignInAt: string | null;
  createdAt: string;
}
