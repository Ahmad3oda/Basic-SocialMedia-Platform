import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';

@Exclude()
export class PostSerializer {
  @Expose()
  @ApiProperty({
    example: 1,
    description: 'ID of the post',
  })
  id: number;

  @Expose()
  @ApiProperty({
    example: 'This is the content of the post',
    description: 'Content of the post',
  })
  content: string;

  @Expose()
  @ApiProperty({
    example: 42,
    description: 'ID of the author who created the post',
  })
  authorId: number;

  @Expose()
  @ApiProperty({
    type: [Array],
    description: 'List of categories for the post, each with a name',
  })
  @Transform(
    ({ value }) => {
      if (!value) return value;
      const array: any[] = [];
      value.forEach((ele) => array.push(ele.name));
      return value.map((el) => el.name);
    },
    { toClassOnly: true }
  )
  categories?: any[] = [];

  @Expose()
  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Post creation timestamp',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Post last update timestamp',
  })
  updatedAt: Date;
}
