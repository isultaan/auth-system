import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { Role, RoleType } from '../entities/Role';
import { asyncHandler } from '../middlewares/errorHandler';

const userRepository = AppDataSource.getRepository(User);
const roleRepository = AppDataSource.getRepository(Role);

export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = ((Number(page) - 1) * Number(limit));

  const [users, total] = await userRepository.findAndCount({
    skip,
    take: Number(limit),
    relations: ['roles'],
    select: ['id', 'email', 'firstName', 'lastName', 'isActive', 'createdAt']
  });

  res.json({
    data: users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await userRepository.findOne({
    where: { id },
    relations: ['roles']
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(user);
});

export const assignRole = asyncHandler(async (req: Request, res: Response) => {
  const { userId, roleName } = req.body;

  const user = await userRepository.findOne({
    where: { id: userId },
    relations: ['roles']
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const role = await roleRepository.findOne({
    where: { name: roleName }
  });

  if (!role) {
    return res.status(404).json({ message: 'Role not found' });
  }

  if (!user.roles.find(r => r.id === role.id)) {
    user.roles.push(role);
    await userRepository.save(user);
  }

  res.json({
    message: 'Role assigned successfully',
    user
  });
});

export const removeRole = asyncHandler(async (req: Request, res: Response) => {
  const { userId, roleName } = req.body;

  const user = await userRepository.findOne({
    where: { id: userId },
    relations: ['roles']
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.roles = user.roles.filter(r => r.name !== roleName);
  await userRepository.save(user);

  res.json({
    message: 'Role removed successfully',
    user
  });
});

export const deactivateUser = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.body;

  const user = await userRepository.findOne({
    where: { id: userId }
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.isActive = false;
  await userRepository.save(user);

  res.json({
    message: 'User deactivated successfully'
  });
});

export const reactivateUser = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.body;

  const user = await userRepository.findOne({
    where: { id: userId }
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.isActive = true;
  await userRepository.save(user);

  res.json({
    message: 'User reactivated successfully'
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.body;

  const user = await userRepository.findOne({
    where: { id: userId }
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  await userRepository.remove(user);

  res.json({
    message: 'User deleted successfully'
  });
});

export const getAllRoles = asyncHandler(async (req: Request, res: Response) => {
  const roles = await roleRepository.find();
  res.json(roles);
});

export const getSystemStats = asyncHandler(async (req: Request, res: Response) => {
  const totalUsers = await userRepository.count();
  const activeUsers = await userRepository.count({ where: { isActive: true } });
  const inactiveUsers = await userRepository.count({ where: { isActive: false } });
  const verifiedUsers = await userRepository.count({ where: { emailVerified: true } });

  res.json({
    stats: {
      totalUsers,
      activeUsers,
      inactiveUsers,
      verifiedUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      verificationRate: totalUsers > 0 ? ((verifiedUsers / totalUsers) * 100).toFixed(2) + '%' : '0%'
    }
  });
});
