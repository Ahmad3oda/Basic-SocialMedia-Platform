import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserSerializer {
  @ApiProperty({
    example: 1,
    description: 'ID of the user',
  })
  @Expose()
  id: number;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email address of the user',
  })
  @Expose()
  email: string;

  @ApiProperty({
    example: 'Ahmad Ouda',
    description: 'Name of the user',
    required: false,
    nullable: true,
  })
  @Expose()
  name?: string | null;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'User creation timestamp',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'User last update timestamp',
  })
  @Expose()
  updatedAt: Date;
}
