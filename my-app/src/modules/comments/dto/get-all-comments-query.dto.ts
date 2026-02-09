import { IsIn, IsOptional, IsString } from 'class-validator';
import { GetAllQueryDto } from 'src/dtos/get-all-query.dto';

export class GetAllCommentsQueryDto extends GetAllQueryDto {
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsIn(['content', 'isArchived', 'createdAt'])
  orderBy? = 'createdAt';

  //   @IsOptional()
  //   @IsObject()
  //   @ValidateNested()
  //   @Type(() => PostFilterDto)
  //   filters?: PostFilterDto;
}
