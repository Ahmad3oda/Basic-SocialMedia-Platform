import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Public } from 'src/decorators/is-public.decorator';
import { CreateProfileMediaDto } from './dto/create-profile-media.dto';
import { MediaService } from './media.service';

@Controller({ path: 'media/profile', version: '1' })
export class ProfileMediaController {
  constructor(private readonly mediaService: MediaService) {}
  /**
   * Upload profile media
   * @param file - profile media
   * @param createMediaDto
   * @returns - Media serializer
   */
  @Public()
  @HttpCode(201)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/profiles',
        filename: (req, file, callback) => {
          const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);

          callback(null, `${uniqueName}${ext}`);
        },
      }),
    }),
  )
  uploadProfileMedia(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          // new FileTypeValidator({ fileType: /image\/(jpeg|jpg|png)/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() createMediaDto: CreateProfileMediaDto,
  ) {
    console.log(file);
    createMediaDto.url = file.filename;
    return this.mediaService.uploadProfileMedia(createMediaDto);
  }

  @Get()
  findAll() {
    return this.mediaService.findAllProfileMedia();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mediaService.findOneProfileMedia(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mediaService.removeProfileMedia(+id);
  }
}
