import type { Profile } from "../enums/profile";

export interface AuthorizedDiscipline {
  name: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profile: Profile;
  municipalityId: string;
  active: boolean;
  mustChangePassword: boolean;
  authorizedDisciplines: AuthorizedDiscipline[];
}