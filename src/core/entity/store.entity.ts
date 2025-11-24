import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';
import { AccessRoles } from 'src/common/enum/roles.enum';

@Entity('store')
export class Store extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  login: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  password: string;

  @Column({
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  fullName: string;

  @Column({
    type: 'enum',
    enum: AccessRoles.STORE,
    nullable: true,
  })
  role: AccessRoles.STORE;

  @Column({
    type: 'decimal',
    default: true,
  })
  wallet: number;

  @Column({
    type: 'varchar',
    unique: true,
    nullable: true,
  })
  phoneNumber: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive: boolean;

  @Column({ type: 'varchar', nullable: true })
  otpCode: string | null;

  @Column({ type: 'timestamp', nullable: true })
  otpExpiresAt: Date | null;
}
