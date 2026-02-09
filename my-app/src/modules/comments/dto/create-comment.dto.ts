import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    description: 'The content of the comment',
    example: 'This is a comment.',
  })
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'The ID of the author creating the comment',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  authorId: number;

  @ApiProperty({
    description: 'The ID of the post the comment is associated with',
    example: 2,
  })
  @IsInt()
  @IsNotEmpty()
  postId: number;
}
