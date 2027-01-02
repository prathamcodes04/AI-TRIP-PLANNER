import { Role } from "../generated/prisma/enums.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        firebaseUid: string;
        email: string;
        name: string | null;
        photoUrl: string | null;
        role: Role;
      };
    }
  }
}

export {};