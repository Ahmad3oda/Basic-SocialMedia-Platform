import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class PostFilterDto {
  @ApiProperty({
    name: 'filters[isArchived]',
  })
  @IsOptional()
  @Type(() => Boolean)
  isArchived?: boolean;

  @ApiProperty({
    name: 'filters[authorId]',
  })
  @IsOptional()
  @Type(() => Number)
  authorId?: number;
}
