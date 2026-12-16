import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { CatalogService } from '../../core/services/catalog.service';
import { Subject, Track } from '../../core/models/models';
import { BreadcrumbComponent, BreadcrumbItem } from '../../shared/ui/breadcrumb/breadcrumb.component';
import { DocumentCardComponent } from '../../shared/ui/document-card/document-card.component';
import { FilterChip, FilterChipsComponent } from '../../shared/ui/filter-chips/filter-chips.component';
import { StateViewComponent } from '../../shared/ui/state-view/state-view.component';
import { SubjectCardComponent } from '../../shared/ui/subject-card/subject-card.component';

interface CatalogChoice {
  id: string;
  subject: Subject;
  route: string[];
}

@Component({
  selector: 'kx-catalog-page',
  imports: [BreadcrumbComponent, DocumentCardComponent, FilterChipsComponent, RouterLink, StateViewComponent, SubjectCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-page.component.html',
  styleUrl: './catalog-page.component.scss',
})
export class CatalogPageComponent {
  readonly examId = input<string | undefined>();
  readonly trackOrSubjectId = input<string | undefined>();
  readonly trackId = input<string | undefined>();
  readonly subjectId = input<string | undefined>();
  readonly year = input<string | undefined>();

  protected readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly title = inject(Title);

  protected readonly exam = computed(() => this.catalog.exams().find((item) => item.id === this.examId()));
  protected readonly selectedTrack = computed(() => {
    const examId = this.examId();
    const id = this.trackId() ?? this.trackOrSubjectId();
    return examId && id ? this.catalog.tracksForExam(examId).find((track) => track.id === id) : undefined;
  });
  protected readonly selectedSubject = computed(() => {
    const examId = this.examId();
    if (!examId) return undefined;
    const id = this.subjectId() ?? (!this.selectedTrack() ? this.trackOrSubjectId() : undefined);
    return id ? this.catalog.subjectsForExam(examId, this.selectedTrack()?.id).find((subject) => subject.id === id) : undefined;
  });
  protected readonly choices = computed<CatalogChoice[]>(() => {
    const exam = this.exam();
    if (!exam) return [];
    const routeTrack = this.selectedTrack();
    const tracks = this.catalog.tracksForExam(exam.id);
    if (!this.trackOrSubjectId() && !this.trackId() && !this.subjectId() && tracks.length) {
      return tracks.map((track) => ({
        id: track.id,
        subject: this.trackAsSubject(track),
        route: ['/', exam.id, track.id],
      }));
    }
    if (!this.selectedSubject()) {
      return this.catalog.subjectsForExam(exam.id, routeTrack?.id).map((subject) => ({
        id: subject.id,
        subject,
        route: routeTrack ? ['/', exam.id, routeTrack.id, subject.id] : ['/', exam.id, subject.id],
      }));
    }
    return [];
  });
  protected readonly documents = computed(() => {
    const exam = this.exam();
    const subject = this.selectedSubject();
    if (!exam || !subject) return [];
    const documents = this.catalog.documentsFor(exam.id, this.selectedTrack()?.id, subject.id)
      .sort((a, b) => b.year - a.year);
    const year = this.selectedYear();
    return year ? documents.filter((document) => document.year === year) : documents;
  });
  protected readonly availableYears = computed(() => {
    const exam = this.exam();
    const subject = this.selectedSubject();
    return exam && subject
      ? this.catalog.yearsForSubject(exam.id, subject.id, this.selectedTrack()?.id)
      : [];
  });
  protected readonly selectedYear = computed(() => {
    const year = Number(this.year());
    return this.year() && this.availableYears().includes(year) ? year : undefined;
  });
  protected readonly examFilters = computed<FilterChip[]>(() => this.catalog.exams().map((exam) => ({
    label: exam.name,
    route: ['/', exam.id],
    selected: exam.id === this.exam()?.id,
  })));
  protected readonly trackFilters = computed<FilterChip[]>(() => {
    const exam = this.exam();
    if (!exam) return [];
    return this.catalog.tracksForExam(exam.id).map((track) => ({
      label: track.name,
      route: ['/', exam.id, track.id],
      selected: track.id === this.selectedTrack()?.id,
    }));
  });
  protected readonly subjectFilters = computed<FilterChip[]>(() => {
    const exam = this.exam();
    if (!exam) return [];
    const track = this.selectedTrack();
    return this.catalog.subjectsForExam(exam.id, this.selectedTrack()?.id).map((subject) => ({
      label: subject.name,
      route: track
        ? ['/', exam.id, track.id, subject.id]
        : ['/', exam.id, subject.id],
      selected: subject.id === this.selectedSubject()?.id,
    }));
  });
  protected readonly yearFilters = computed<FilterChip[]>(() => {
    const route = this.subjectRoute();
    return [
      { label: 'Toutes', route, queryParams: { year: null }, selected: !this.selectedYear() },
      ...this.availableYears().map((year) => ({
        label: String(year),
        route,
        queryParams: { year },
        selected: year === this.selectedYear(),
      })),
    ];
  });
  protected readonly validPath = computed(() => {
    if (!this.exam()) return false;
    if (!this.trackOrSubjectId() && !this.trackId() && !this.subjectId()) return true;
    if (this.trackId()) return !!this.selectedTrack() && !!this.selectedSubject();
    if (this.selectedTrack()) return !this.subjectId() || !!this.selectedSubject();
    return !!this.selectedSubject();
  });
  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [{ label: 'Accueil', route: ['/'] }];
    const exam = this.exam();
    if (exam) items.push({ label: exam.name, route: ['/', exam.id] });
    const track = this.selectedTrack();
    if (exam && track) items.push({ label: track.name, route: ['/', exam.id, track.id] });
    const subject = this.selectedSubject();
    if (subject && exam) {
      items.push({
        label: subject.name,
        route: track ? ['/', exam.id, track.id, subject.id] : ['/', exam.id, subject.id],
      });
    }
    return items;
  });
  protected readonly heading = computed(() =>
    this.selectedSubject()?.name ?? this.selectedTrack()?.name ?? this.exam()?.name ?? 'Catalogue',
  );
  protected readonly choicesState = computed(() => this.choices().length ? 'success' : 'empty');
  protected readonly documentsState = computed(() => this.documents().length ? 'success' : 'empty');
  protected readonly redirectSegments = computed((): string[] | null => {
    const exam = this.exam();
    if (!exam || this.catalog.state() !== 'success') return null;
    const track = this.selectedTrack();
    if (!this.trackOrSubjectId() && !this.trackId() && !this.subjectId()) {
      const tracks = this.catalog.tracksForExam(exam.id);
      if (tracks.length === 1) return ['/', exam.id, tracks[0].id];
      const subjects = this.catalog.subjectsForExam(exam.id);
      if (!tracks.length && subjects.length === 1) return ['/', exam.id, subjects[0].id];
    } else if (track && !this.subjectId()) {
      const subjects = this.catalog.subjectsForExam(exam.id, track.id);
      if (subjects.length === 1) return ['/', exam.id, track.id, subjects[0].id];
    }
    return null;
  });

  constructor() {
    effect(() => {
      const segments = this.redirectSegments();
      if (segments) void this.router.navigate(segments, { replaceUrl: true });
    });
    effect(() => {
      if (this.catalog.state() !== 'success') return;
      const exam = this.exam();
      this.title.setTitle(this.validPath() ? `${this.heading()} — KOMANNEX` : 'Introuvable — KOMANNEX');
      if (exam && this.validPath()) this.catalog.rememberChoice(exam.id, this.selectedTrack()?.id);
    });
  }

  protected retry(): void {
    this.catalog.retry();
  }

  protected subjectRoute(): string[] {
    const exam = this.exam();
    const subject = this.selectedSubject();
    if (!exam || !subject) return ['/'];
    const track = this.selectedTrack();
    return track ? ['/', exam.id, track.id, subject.id] : ['/', exam.id, subject.id];
  }

  protected trackAsSubject(track: Track): Subject {
    return { id: track.id, name: track.name, order: track.order, icon: 'book' };
  }
}
