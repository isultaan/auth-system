import { AppDataSource } from '../config/database';
import { Role, RoleType } from '../entities/Role';

const seedRoles = async () => {
  const roleRepository = AppDataSource.getRepository(Role);

  const roles = [
    {
      name: RoleType.USER,
      description: 'Regular user role',
      permissions: ['read:profile', 'update:profile']
    },
    {
      name: RoleType.MODERATOR,
      description: 'Moderator role',
      permissions: ['read:profile', 'update:profile', 'moderate:content']
    },
    {
      name: RoleType.ADMIN,
      description: 'Administrator role',
      permissions: ['*']
    }
  ];

  for (const roleData of roles) {
    const existingRole = await roleRepository.findOne({
      where: { name: roleData.name }
    });

    if (!existingRole) {
      const role = roleRepository.create(roleData);
      await roleRepository.save(role);
      console.log(`✓ Created ${roleData.name} role`);
    } else {
      console.log(`✓ ${roleData.name} role already exists`);
    }
  }
};

const runSeed = async () => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    console.log('Seeding database...');
    await seedRoles();
    console.log('✓ Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

runSeed();
