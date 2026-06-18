import { UserRole } from '../../../common/types/enums';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../../common/errors/AppError';

// --- Mocks (must be declared before authService import) ---

const mockUserRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockDoctorRepo = {
  findOne: jest.fn(),
};

jest.mock('../../../config/data-source', () => ({
  AppDataSource: {
    getRepository: jest.fn((entity: unknown) => {
      const { User } = require('../../../entities/User');
      const { Doctor } = require('../../../entities/Doctor');
      if (entity === User) return mockUserRepo;
      if (entity === Doctor) return mockDoctorRepo;
      return mockUserRepo;
    }),
  },
}));

jest.mock('../../../common/utils/password', () => ({
  hashPassword: jest.fn().mockResolvedValue('hashed_password'),
  verifyPassword: jest.fn(),
}));

jest.mock('../../../common/utils/jwt', () => ({
  signAccessToken: jest.fn().mockReturnValue('access_token'),
  signRefreshToken: jest.fn().mockReturnValue('refresh_token'),
  verifyRefreshToken: jest.fn(),
}));

jest.mock('../../users/user.mapper', () => ({
  toUserDTO: jest.fn((user: unknown) => user),
}));

import { authService } from '../auth.service';
import { hashPassword, verifyPassword } from '../../../common/utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../../common/utils/jwt';

// -------------------------------------------------------

const mockPatientUser = {
  id: 'user-1',
  email: 'patient@example.com',
  passwordHash: 'hashed_password',
  fullName: 'Test Patient',
  role: UserRole.PATIENT,
  phone: null,
  age: null,
  sex: null,
  isActive: true,
  createdAt: new Date(),
};

const mockDoctorUser = {
  ...mockPatientUser,
  id: 'doctor-user-1',
  email: 'doctor@example.com',
  role: UserRole.DOCTOR,
};

beforeEach(() => {
  jest.clearAllMocks();
});

// -------------------------------------------------------
// FR-1: Patient Registration
// -------------------------------------------------------
describe('FR-1: register', () => {
  it('creates a PATIENT account and returns tokens', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockReturnValue(mockPatientUser);
    mockUserRepo.save.mockResolvedValue(mockPatientUser);

    const result = await authService.register({
      email: 'patient@example.com',
      password: 'password123',
      fullName: 'Test Patient',
    });

    expect(mockUserRepo.findOne).toHaveBeenCalledWith({ where: { email: 'patient@example.com' } });
    expect(hashPassword).toHaveBeenCalledWith('password123');
    expect(mockUserRepo.save).toHaveBeenCalled();
    expect(result.accessToken).toBe('access_token');
    expect(result.refreshToken).toBe('refresh_token');
    expect(result.user).toEqual(mockPatientUser);
  });

  it('throws ConflictError when email already exists', async () => {
    mockUserRepo.findOne.mockResolvedValue(mockPatientUser);

    await expect(
      authService.register({ email: 'patient@example.com', password: 'password123', fullName: 'Test' })
    ).rejects.toThrow(ConflictError);
  });

  it('calls hashPassword with the plain password', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockReturnValue(mockPatientUser);
    mockUserRepo.save.mockResolvedValue(mockPatientUser);

    await authService.register({ email: 'new@example.com', password: 'mySecret8', fullName: 'New User' });

    expect(hashPassword).toHaveBeenCalledWith('mySecret8');
  });

  it('includes doctorId=null in access token for PATIENT role', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockReturnValue(mockPatientUser);
    mockUserRepo.save.mockResolvedValue(mockPatientUser);

    await authService.register({ email: 'new@example.com', password: 'pass1234', fullName: 'New' });

    expect(signAccessToken).toHaveBeenCalledWith(
      expect.objectContaining({ role: UserRole.PATIENT, doctorId: null })
    );
  });
});

// -------------------------------------------------------
// FR-2: Login
// -------------------------------------------------------
describe('FR-2: login', () => {
  const qb = {
    addSelect: jest.fn(),
    where: jest.fn(),
    getOne: jest.fn(),
  };

  beforeEach(() => {
    qb.addSelect.mockReturnValue(qb);
    qb.where.mockReturnValue(qb);
    mockUserRepo.createQueryBuilder.mockReturnValue(qb);
  });

  it('returns tokens on valid credentials', async () => {
    qb.getOne.mockResolvedValue(mockPatientUser);
    (verifyPassword as jest.Mock).mockResolvedValue(true);

    const result = await authService.login({ email: 'patient@example.com', password: 'password123' });

    expect(verifyPassword).toHaveBeenCalledWith('password123', 'hashed_password');
    expect(result.accessToken).toBe('access_token');
    expect(result.refreshToken).toBe('refresh_token');
  });

  it('throws UnauthorizedError for unknown email', async () => {
    qb.getOne.mockResolvedValue(null);

    await expect(
      authService.login({ email: 'nobody@example.com', password: 'any' })
    ).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError for inactive user', async () => {
    qb.getOne.mockResolvedValue({ ...mockPatientUser, isActive: false });

    await expect(
      authService.login({ email: 'patient@example.com', password: 'password123' })
    ).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError for wrong password', async () => {
    qb.getOne.mockResolvedValue(mockPatientUser);
    (verifyPassword as jest.Mock).mockResolvedValue(false);

    await expect(
      authService.login({ email: 'patient@example.com', password: 'wrongpass' })
    ).rejects.toThrow(UnauthorizedError);
  });

  it('includes doctorId in token when user is DOCTOR', async () => {
    qb.getOne.mockResolvedValue(mockDoctorUser);
    (verifyPassword as jest.Mock).mockResolvedValue(true);
    mockDoctorRepo.findOne.mockResolvedValue({ id: 'doctor-profile-1', userId: 'doctor-user-1' });

    await authService.login({ email: 'doctor@example.com', password: 'password123' });

    expect(signAccessToken).toHaveBeenCalledWith(
      expect.objectContaining({ doctorId: 'doctor-profile-1' })
    );
  });
});

// -------------------------------------------------------
// FR-3: Token Refresh
// -------------------------------------------------------
describe('FR-3: refresh', () => {
  it('returns new token pair on valid refresh token', async () => {
    (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'user-1', tokenType: 'refresh' });
    mockUserRepo.findOne.mockResolvedValue(mockPatientUser);

    const result = await authService.refresh('valid_refresh_token');

    expect(verifyRefreshToken).toHaveBeenCalledWith('valid_refresh_token');
    expect(result.accessToken).toBe('access_token');
    expect(result.refreshToken).toBe('refresh_token');
  });

  it('throws UnauthorizedError when user not found', async () => {
    (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'ghost-user', tokenType: 'refresh' });
    mockUserRepo.findOne.mockResolvedValue(null);

    await expect(authService.refresh('some_token')).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when user is inactive', async () => {
    (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'user-1', tokenType: 'refresh' });
    mockUserRepo.findOne.mockResolvedValue({ ...mockPatientUser, isActive: false });

    await expect(authService.refresh('some_token')).rejects.toThrow(UnauthorizedError);
  });

  it('propagates UnauthorizedError from verifyRefreshToken for bad token', async () => {
    (verifyRefreshToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError('Invalid or expired refresh token');
    });

    await expect(authService.refresh('bad_token')).rejects.toThrow(UnauthorizedError);
  });
});

// -------------------------------------------------------
// FR-4: Profile Management — Get Profile
// -------------------------------------------------------
describe('FR-4: me (get profile)', () => {
  it('returns user DTO when user exists', async () => {
    mockUserRepo.findOne.mockResolvedValue(mockPatientUser);

    const result = await authService.me('user-1');

    expect(mockUserRepo.findOne).toHaveBeenCalledWith({ where: { id: 'user-1' } });
    expect(result).toEqual(mockPatientUser);
  });

  it('throws NotFoundError when user does not exist', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);

    await expect(authService.me('nonexistent-id')).rejects.toThrow(NotFoundError);
  });
});
