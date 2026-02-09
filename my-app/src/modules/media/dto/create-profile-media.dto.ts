import { IsEmpty, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateProfileMediaDto {
  @IsString()
  @IsEmpty()
  url: string = '';

  @IsInt()
  @IsNotEmpty()
  profileId: number;
}
