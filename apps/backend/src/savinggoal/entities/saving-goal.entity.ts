import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, RelationId } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity()
export class SavingGoal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @RelationId((savingGoal: SavingGoal) => savingGoal.user)
  userId: string;

  @Column({ nullable: false })
  name: string;

  @Column({ type: 'decimal', nullable: false })
  targetAmount: number;

  @Column({ type: 'bigint', nullable: true })
  startDateTimeStamp: number;

  @Column({ type: 'bigint', nullable: true })
  endDateTimeStamp: number;
}
