import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column()
  firstName: string;

  @Column('date')
  birthdate: string;

  @Column()
  password: string;

  @Column({ default: false })
  isAdminRole: boolean;

  @Column({ nullable: true })
  refreshToken: string;
}
