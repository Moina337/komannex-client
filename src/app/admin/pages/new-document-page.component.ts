import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AdminApiService } from '../core/admin-api.service';
import {
  AdminReferenceData,
  SessionKind,
} from '../core/admin.models';
import { validatePdfFile } from '../shared/pdf-file-validation';
import { ButtonDirective } from '../../shared/ui/button/button.directive';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';
import { AdminIconComponent } from '../shared/admin-icon.component';
import { StateViewComponent } from '../../shared/ui/state-view/state-view.component';
import { CatalogState } from '../../core/models/models';

function problemMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'Une erreur inattendue est survenue.';
  const body: unknown = error.error;
  if (typeof body === 'object' && body !== null && 'detail' in body) {
    const detail = body.detail;
    if (typeof detail === 'string' && detail.trim()) return detail;
  }
  if (typeof body === 'object' && body !== null && 'title' in body) {
    const title = body.title;
    if (typeof title === 'string' && title.trim()) return title;
  }
  return error.status === 0 ? 'Impossible de joindre le serveur.' : 'Une erreur est survenue.';
}

@Component({
  selector: 'kx-new-document-page',
  imports: [ButtonDirective, FileSizePipe, AdminIconComponent, RouterLink, StateViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-document-page.component.html',
  styleUrl: './new-document-page.component.scss',
})
export class NewDocumentPageComponent implements OnInit, OnDestroy {
  private readonly api = inject(AdminApiService);
  private readonly router = inject(Router);
  private uploadSubscription: Subscription | null = null;

  protected readonly reference = signal<AdminReferenceData | null>(null);
  protected readonly referenceState = signal<CatalogState>('loading');
  protected readonly examSlug = signal('');
  protected readonly trackSlug = signal('');
  protected readonly subjectSlug = signal('');
  protected readonly year = signal(new Date().getFullYear());
  protected readonly session = signal<SessionKind>('NORMALE');
  protected readonly file = signal<File | null>(null);
  protected readonly fileError = signal('');
  protected readonly formError = signal('');
  protected readonly submitted = signal(false);
  protected readonly uploading = signal(false);
  protected readonly progress = signal(0);
  protected readonly selectedExam = computed(() => this.reference()?.exams.find((exam) => exam.slug === this.examSlug()) ?? null);
  protected readonly selectedSubject = computed(() => this.reference()?.subjects.find((subject) => subject.slug === this.subjectSlug()) ?? null);
  protected readonly summary = computed(() => {
    const exam = this.selectedExam();
    const subject = this.selectedSubject();
    if (!exam || !subject) return '';
    const track = exam.usesTracks ? exam.tracks.find((item) => item.slug === this.trackSlug()) : undefined;
    return [exam.name, track?.name, subject.name, this.year()].filter(Boolean).join(' · ');
  });

  ngOnInit(): void {
    this.loadReference();
  }

  ngOnDestroy(): void {
    this.uploadSubscription?.unsubscribe();
  }

  protected loadReference(): void {
    this.referenceState.set('loading');
    this.formError.set('');
    this.api.getReference().subscribe({
      next: (reference) => {
        this.reference.set(reference);
        this.referenceState.set(reference.exams.length && reference.subjects.length ? 'success' : 'empty');
      },
      error: (error: unknown) => {
        this.formError.set(problemMessage(error));
        this.referenceState.set('error');
      },
    });
  }

  protected selectExam(event: Event): void {
    this.examSlug.set((event.target as HTMLSelectElement).value);
    this.trackSlug.set('');
    this.formError.set('');
  }

  protected selectTrack(event: Event): void {
    this.trackSlug.set((event.target as HTMLSelectElement).value);
    this.formError.set('');
  }

  protected selectSubject(event: Event): void {
    this.subjectSlug.set((event.target as HTMLSelectElement).value);
    this.formError.set('');
  }

  protected setYear(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.year.set(Number.isInteger(value) ? value : 0);
    this.formError.set('');
  }

  protected setSession(event: Event): void {
    this.session.set((event.target as HTMLSelectElement).value as SessionKind);
  }

  protected selectFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = '';
    this.file.set(null);
    this.fileError.set('');
    if (!file) return;
    void validatePdfFile(file).then((error) => {
      if (error) {
        this.fileError.set(error);
      } else {
        this.file.set(file);
      }
    }).catch(() => this.fileError.set('Impossible de vérifier le fichier.'));
  }

  protected fieldError(field: 'exam' | 'track' | 'subject' | 'year' | 'file'): string {
    if (!this.submitted()) return '';
    if (field === 'exam' && !this.examSlug()) return 'Sélectionne un examen.';
    if (field === 'track' && this.selectedExam()?.usesTracks && !this.trackSlug()) return 'Sélectionne une série.';
    if (field === 'subject' && !this.subjectSlug()) return 'Sélectionne une matière.';
    if (field === 'year' && (this.year() < 1960 || this.year() > 2100)) return 'L’année doit être comprise entre 1960 et 2100.';
    if (field === 'file' && !this.file()) return this.fileError() || 'Sélectionne un fichier PDF.';
    return '';
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.formError.set('');
    const exam = this.selectedExam();
    const file = this.file();
    if (!exam || !this.selectedSubject() || (exam.usesTracks && !this.trackSlug()) ||
      this.year() < 1960 || this.year() > 2100 || !file) {
      return;
    }
    if (this.uploading()) return;

    this.uploading.set(true);
    this.progress.set(0);
    this.uploadSubscription = this.api.createDocument(
      exam.slug,
      exam.usesTracks ? this.trackSlug() : undefined,
      this.subjectSlug(),
      this.year(),
      this.session(),
      file,
    ).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress) {
          if (event.total) this.progress.set(Math.round((event.loaded / event.total) * 100));
        } else if (event.type === HttpEventType.Response) {
          if (event.body) {
            this.uploading.set(false);
            void this.router.navigate(['/admin'], { queryParams: { created: event.body.id } });
          } else {
            this.uploading.set(false);
            this.formError.set('Le serveur n’a pas renvoyé le sujet créé.');
          }
        }
      },
      error: (error: unknown) => {
        this.uploading.set(false);
        this.formError.set(problemMessage(error));
      },
    });
  }

  protected cancelUpload(): void {
    this.uploadSubscription?.unsubscribe();
    this.uploadSubscription = null;
    this.uploading.set(false);
    this.progress.set(0);
    this.formError.set('Envoi annulé.');
  }

  protected onYearFocus(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

}
