import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { User } from './User';

@Entity('two_factor_auth')
export class TwoFactorAuth {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  secret!: string;

  @Column({ default: false })
  isEnabled!: boolean;

  @Column('simple-array', { default: '' })
  backupCodes!: string[];

  @Column({ nullable: true })
  enabledAt?: Date;

  @ManyToOne(() => User, (user) => user.twoFactorAuth, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  userId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
