import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { STEPS } from '../../core/data/mock-data';
import { CatalogService } from '../../core/services/catalog.service';
import { environment } from '../../../environments/environment';
import { DocumentCardComponent } from '../../shared/ui/document-card/document-card.component';
import { ExamCardComponent } from '../../shared/ui/exam-card/exam-card.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { SearchBarComponent } from '../../shared/ui/search-bar/search-bar.component';
import { SubjectCardComponent } from '../../shared/ui/subject-card/subject-card.component';
import { StateViewComponent } from '../../shared/ui/state-view/state-view.component';
import { HeroIllustrationComponent } from './hero-illustration.component';

@Component({
  selector: 'kx-home',
  imports: [SearchBarComponent, ExamCardComponent, DocumentCardComponent, SubjectCardComponent, IconComponent, HeroIllustrationComponent, RouterLink, StateViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly steps = STEPS;
  protected readonly latestDocuments = this.catalog.latestDocuments;
  protected readonly showSampleNotice = environment.showSampleNotice;
  private readonly router = inject(Router);

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: 'Retrouve gratuitement les anciens sujets d’examens aux Comores. Consulte-les en ligne ou télécharge-les en PDF, sans compte.' });
    effect(() => {
      if (this.catalog.state() !== 'success') return;
      const exams = this.catalog.exams();
      if (exams.length === 1) void this.router.navigate(['/', exams[0].id], { replaceUrl: true });
    });
  }

  protected search(q: string) {
    this.router.navigate(['/recherche'], { queryParams: { q: q || null } });
  }
}
