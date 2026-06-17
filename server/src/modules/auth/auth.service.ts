import { AppDataSource } from '../../config/data-source';
import { User } from '../../entities/User';
import { Doctor } from '../../entities/Doctor';
import { UserRole } from '../../common/types/enums';
import { hashPassword, verifyPassword } from '../../common/utils/password';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../common/utils/jwt';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../common/errors/AppError';
import { toUserDTO } from '../users/user.mapper';
import { LoginInput, RegisterInput } from './auth.schemas';

const userRepo = () => AppDataSource.getRepository(User);
const doctorRepo = () => AppDataSource.getRepository(Doctor);

async function issueTokens(user: User) {
  // A doctor user carries its doctorId in the token for ownership checks.
  let doctorId: string | null = null;
  if (user.role === UserRole.DOCTOR) {
    const doc = await doctorRepo().findOne({ where: { userId: user.id } });
    doctorId = doc?.id ?? null;
  }
  return {
    accessToken: signAccessToken({ sub: user.id, email: user.email, role: user.role, doctorId }),
    refreshToken: signRefreshToken(user.id),
  };
}

export const authService = {
  /** Public self-registration always creates a PATIENT account. */
  async register(input: RegisterInput) {
    const existing = await userRepo().findOne({ where: { email: input.email } });
    if (existing) throw new ConflictError('An account with that email already exists');

    const user = userRepo().create({
      email: input.email,
      passwordHash: await hashPassword(input.password),
      fullName: input.fullName,
      role: UserRole.PATIENT,
      phone: input.phone ?? null,
      age: input.age ?? null,
      sex: input.sex ?? null,
    });
    await userRepo().save(user);

    const tokens = await issueTokens(user);
    return { user: toUserDTO(user), ...tokens };
  },

  async login(input: LoginInput) {
    const user = await userRepo()
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: input.email })
      .getOne();

    if (!user || !user.isActive) throw new UnauthorizedError('Invalid credentials');

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const tokens = await issueTokens(user);
    return { user: toUserDTO(user), ...tokens };
  },

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const user = await userRepo().findOne({ where: { id: payload.sub } });
    if (!user || !user.isActive) throw new UnauthorizedError('Account no longer active');
    return issueTokens(user);
  },

  async me(userId: string) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');
    return toUserDTO(user);
  },
};
