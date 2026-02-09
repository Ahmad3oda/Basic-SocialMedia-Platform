import { IsEmpty, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreatePostMediaDto {
  @IsString()
  @IsEmpty()
  url: string = '';

  @IsInt()
  @IsNotEmpty()
  postId: number;
}
