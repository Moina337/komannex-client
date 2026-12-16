import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { ApiExamRepository } from './core/repositories/api-exam.repository';
import { ExamRepository } from './core/repositories/exam.repository';
import { MockExamRepository } from './core/repositories/mock-exam.repository';
import { adminAuthInterceptor } from './core/interceptors/admin-auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withFetch(), withInterceptors([adminAuthInterceptor])),
    { provide: ExamRepository, useClass: environment.useMockData ? MockExamRepository : ApiExamRepository },
    provideRouter(
      routes,
      withComponentInputBinding(), // les query params deviennent des input()
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
  ],
};
