import { Controller, Post, Get, UploadedFile, UploadedFiles, UseInterceptors, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Session, type UserSession, Roles } from "@thallesp/nestjs-better-auth";

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService) { }

    @Get("me")
    @Roles(['user', 'admin'])
    async getProfile(@Session() session: UserSession) {
        return session;
    }

    @Post('me/update-avatar')
    @Roles(['user'])
    @UseInterceptors(FileInterceptor('file'))
    async uploadAvatar(
        @UploadedFile() file: Express.Multer.File,
        @Session() session: UserSession,
    ) {
        return this.userService.uploadUserAvatar(file, session);
    }
}
