import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { GithubService } from './github.service';

@Controller('integrations/github')
export class GithubController {
  constructor(private readonly githubService: GithubService) {}

  @Get('auth')
  getAuthUrl() {
    const url = this.githubService.getAuthUrl();
    return { success: true, data: { url } };
  }

  @Get('callback')
  async handleCallback(@Query('code') code: string) {
    const token = await this.githubService.exchangeCode(code);
    return { success: true, data: { token } };
  }

  @Get('repos')
  async getRepositories(@Query('token') token: string) {
    const repos = await this.githubService.getRepositories(token);
    return { success: true, data: repos };
  }

  @Post('clone')
  async cloneRepository(
    @Body('token') token: string,
    @Body('owner') owner: string,
    @Body('repo') repo: string,
  ) {
    const result = await this.githubService.cloneRepository(token, owner, repo);
    return { success: true, data: result };
  }

  @Post('create-issue')
  async createIssue(
    @Body('token') token: string,
    @Body('owner') owner: string,
    @Body('repo') repo: string,
    @Body('title') title: string,
    @Body('body') body: string,
    @Body('labels') labels?: string[],
  ) {
    const issue = await this.githubService.createIssue(token, owner, repo, title, body, labels);
    return { success: true, data: issue };
  }
}
