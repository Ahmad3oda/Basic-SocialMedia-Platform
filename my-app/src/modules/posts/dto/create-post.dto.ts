import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
  @ApiProperty({
    description: 'Content of the post',
    example: 'This is an example post content.',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'ID of the author creating the post',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  authorId: number;

  @ApiProperty({
    description: 'Array of category IDs associated with the post',
    example: [1, 2, 3],
  })
  @IsInt({ each: true })
  @IsOptional()
  categories?: number[] = [];
}
