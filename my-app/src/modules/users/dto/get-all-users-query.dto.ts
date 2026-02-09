import { IsIn, IsOptional, IsString } from 'class-validator';
import { GetAllQueryDto } from 'src/dtos/get-all-query.dto';

export class GetAllUsersQueryDto extends GetAllQueryDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsIn(['email', 'createdAt'])
  orderBy? = 'createdAt';

  //   @IsOptional()
  //   @IsObject()
  //   @ValidateNested()
  //   @Type(() => PostFilterDto)
  //   filters?: PostFilterDto;
}
