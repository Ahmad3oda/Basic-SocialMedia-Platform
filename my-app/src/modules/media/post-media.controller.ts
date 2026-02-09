import {
  BadRequestException,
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
import { CreatePostMediaDto } from './dto/create-post-media.dto';
import { MediaService } from './media.service';

@Controller({ path: 'media/post', version: '1' })
export class PostMediaController {
  constructor(private readonly mediaService: MediaService) {}

  /**
   * Upload Post Media
   * @param file - Post media
   * @param createMediaDto
   * @returns - Media serializer
   */
  @Public()
  @HttpCode(201)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/posts',
        filename: (req, file, callback) => {
          const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);

          callback(null, `${uniqueName}${ext}`);
        },
      }),

      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  uploadPostMedia(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          // new FileTypeValidator({ fileType: /image\/(jpeg|jpg|png)/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() createMediaDto: CreatePostMediaDto,
  ) {
    console.log(file);
    createMediaDto.url = file.filename;
    return this.mediaService.uploadPostMedia(createMediaDto);
  }
  @Get()
  findAll() {
    return this.mediaService.findAllPostMedia();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mediaService.findOnePostMedia(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mediaService.removePostMedia(+id);
  }
}
