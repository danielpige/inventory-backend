import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'audits' })
export class Audit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  entity: string; // e.g. 'Product'

  @Column()
  entityId: string;

  @Column()
  action: string; // CREATE, UPDATE, DELETE, IMPORT

  @Column({ type: 'jsonb', nullable: true })
  before?: any;

  @Column({ type: 'jsonb', nullable: true })
  after?: any;

  @Column({ nullable: true })
  userId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
