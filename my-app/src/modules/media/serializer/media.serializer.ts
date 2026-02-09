import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class MediaSerializer {
  @IsString()
  @IsNotEmpty()
  url: string;

  @IsInt()
  @IsNotEmpty()
  Id: number;
}
