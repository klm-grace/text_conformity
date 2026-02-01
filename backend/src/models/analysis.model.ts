import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

/**
 * Analysis Entity
 * Stores text analysis results with conformity scores
 */
@Entity('analyses')
export class Analysis implements TC_Analysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  text: string;

  @Column('integer')
  @Index()
  score: number;

  @CreateDateColumn({ name: 'created_at' })
  @Index()
  createdAt: Date;
}
