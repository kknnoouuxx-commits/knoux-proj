import { Module } from '@nestjs/common';
import { GithubModule } from './github/github.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';

@Module({
  imports: [GithubModule, WhatsappModule],
  exports: [GithubModule, WhatsappModule],
})
export class IntegrationsModule {}
