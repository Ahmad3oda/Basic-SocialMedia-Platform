import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class CategorySerializer {
  @ApiProperty({
    example: 1,
    description: 'ID of the category',
  })
  @Expose()
  id: number;

  @ApiProperty({
    example: 'Technology',
    description: 'Name of the category',
  })
  @Expose()
  name: string;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Category creation timestamp',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Category last update timestamp',
  })
  @Expose()
  updatedAt: Date;
}
