import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminAuthService } from '../core/admin-auth.service';
import { AdminNoticeService } from '../../core/services/admin-notice.service';
import { environment } from '../../../environments/environment';
import { IconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'kx-admin-layout',
  imports: [IconComponent, RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  protected readonly auth = inject(AdminAuthService);
  protected readonly notice = inject(AdminNoticeService);
  protected readonly isDemo = environment.useMockData;
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);
  private previousRobots: string | null = null;
  private navigationSubscription = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
  ).subscribe(() => this.updateTitle());

  ngOnInit(): void {
    const existing = this.meta.getTag('name="robots"');
    this.previousRobots = existing?.content ?? null;
    this.meta.updateTag({ name: 'robots', content: 'noindex,nofollow' });
    this.updateTitle();

    if (!this.isDemo && this.auth.state() === 'inconnu') {
      this.auth.checkSession().subscribe();
    }
  }

  ngOnDestroy(): void {
    this.navigationSubscription.unsubscribe();
    this.meta.removeTag('name="robots"');
    if (this.previousRobots !== null) {
      this.meta.addTag({ name: 'robots', content: this.previousRobots });
    }
  }

  protected logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/admin/login']),
      error: () => {
        this.notice.show('Impossible de joindre le serveur pour fermer la session.');
        void this.router.navigate(['/admin/login']);
      },
    });
  }

  protected clearNotice(): void {
    this.notice.clear();
  }

  private updateTitle(): void {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const pageTitle = route.title ?? 'Administration';
    this.title.setTitle(`${pageTitle} — Administration KOMANNEX`);
  }
}
