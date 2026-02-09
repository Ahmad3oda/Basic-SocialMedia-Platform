import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class CommentSerializer {
  @ApiProperty({
    example: 1,
    description: 'ID of the comment',
  })
  @Expose()
  id: number;

  @ApiProperty({
    example: 'This is the content of the comment',
    description: 'Content of the comment',
  })
  @Expose()
  content: string;

  @ApiProperty({
    example: 42,
    description: 'ID of the author who created the comment',
  })
  @Expose()
  authorId: number;

  @ApiProperty({
    example: 42,
    description: 'ID of the post',
  })
  @Expose()
  postId: number;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Post creation timestamp',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    example: '2026-01-20T12:34:56.000Z',
    description: 'Post last update timestamp',
  })
  @Expose()
  updatedAt: Date;
}
