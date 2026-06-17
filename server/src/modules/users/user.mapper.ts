import { User } from '../../entities/User';

/** Public, password-free view of a user. */
export function toUserDTO(user: User) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    phone: user.phone,
    age: user.age,
    sex: user.sex,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}
