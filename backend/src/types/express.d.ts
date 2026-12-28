import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface UserContext {
      id: string;
      email: string;
      fullName: string;
      role: Role;
      companyId?: string | null;
      vendorId?: string | null;
    }

    interface Request {
      user?: UserContext;
    }
  }
}

export {};
