import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { GetAllQueryDto } from 'src/dtos/get-all-query.dto';
import { PostFilterDto } from './filter-post.dto';

export class GetAllPostsQueryDto extends GetAllQueryDto {
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsIn(['content', 'isArchived', 'createdAt'])
  orderBy? = 'createdAt';

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PostFilterDto)
  filters?: PostFilterDto;
}
