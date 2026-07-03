import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { asyncHandler } from '../middlewares/errorHandler';

const userRepository = AppDataSource.getRepository(User);

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const user = await userRepository.findOne({
    where: { id: req.user.id },
    relations: ['roles']
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    profilePicture: user.profilePicture,
    roles: user.roles.map(r => r.name),
    createdAt: user.createdAt
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { firstName, lastName } = req.body;

  const user = await userRepository.findOne({
    where: { id: req.user.id }
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;

  const updated = await userRepository.save(user);

  res.json({
    message: 'Profile updated successfully',
    user: {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName
    }
  });
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const user = await userRepository.findOne({
    where: { id: req.user.id }
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  await userRepository.remove(user);

  res.json({ message: 'Account deleted successfully' });
});
