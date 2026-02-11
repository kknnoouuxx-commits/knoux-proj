import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GithubService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(private configService: ConfigService) {
    this.clientId = this.configService.get('GITHUB_CLIENT_ID') || '';
    this.clientSecret = this.configService.get('GITHUB_CLIENT_SECRET') || '';
    this.redirectUri = this.configService.get('GITHUB_REDIRECT_URI') || 'http://localhost:3001/api/integrations/github/callback';
  }

  getAuthUrl(): string {
    const scopes = ['repo', 'read:user'];
    return `https://github.com/login/oauth/authorize?client_id=${this.clientId}&redirect_uri=${encodeURIComponent(this.redirectUri)}&scope=${encodeURIComponent(scopes.join(' '))}`;
  }

  async exchangeCode(code: string): Promise<string> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        redirect_uri: this.redirectUri,
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error_description);
    }

    return data.access_token;
  }

  async getRepositories(token: string): Promise<any[]> {
    const response = await fetch('https://api.github.com/user/repos', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch repositories');
    }

    const repos = await response.json();
    return repos.map((repo: any) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      url: repo.html_url,
      defaultBranch: repo.default_branch,
      private: repo.private,
      description: repo.description,
    }));
  }

  async cloneRepository(token: string, owner: string, repo: string): Promise<any> {
    // In a real implementation, this would clone the repository
    // For now, return the clone URL
    return {
      cloneUrl: `https://${token}@github.com/${owner}/${repo}.git`,
      httpsUrl: `https://github.com/${owner}/${repo}.git`,
      sshUrl: `git@github.com:${owner}/${repo}.git`,
    };
  }

  async createIssue(
    token: string,
    owner: string,
    repo: string,
    title: string,
    body: string,
    labels?: string[],
  ): Promise<any> {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        body,
        labels,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create issue');
    }

    return response.json();
  }

  async createWebhook(
    token: string,
    owner: string,
    repo: string,
    webhookUrl: string,
  ): Promise<any> {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/hooks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'web',
        active: true,
        events: ['push', 'pull_request'],
        config: {
          url: webhookUrl,
          content_type: 'json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create webhook');
    }

    return response.json();
  }
}
