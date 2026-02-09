import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';
export class CreateUserDto {
  @ApiProperty({
    description: 'The email address of the user',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The name of the user',
    example: 'JohnDoe',
    required: false,
  })
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'The password for the user account',
    example: 'securePassword123',
  })
  @IsString()
  @MinLength(6)
  password: string;
}
