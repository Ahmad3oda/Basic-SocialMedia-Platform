import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt } from 'class-validator';

export class AssignRolesDto {
  @ApiProperty({
    example: [1, 4, 6],
    description: 'IDs of the wanted roles to be assigned',
  })
  @IsArray()
  @IsInt({ each: true })
  roles: number[];
}
