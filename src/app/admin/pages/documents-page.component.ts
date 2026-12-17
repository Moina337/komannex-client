import { ChangeDetectionStrategy, Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { AdminApiService } from '../core/admin-api.service';
import { AdminDocument } from '../core/admin.models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { AdminDatePipe } from '../shared/admin-date.pipe';
import { validatePdfFile } from '../shared/pdf-file-validation';
import { BadgeComponent } from '../../shared/ui/badge/badge.component';
import { ButtonDirective } from '../../shared/ui/button/button.directive';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';
import { AdminIconComponent } from '../shared/admin-icon.component';
import { StateViewComponent } from '../../shared/ui/state-view/state-view.component';
import { CatalogState } from '../../core/models/models';

type DocumentFilter = 'all' | 'draft' | 'published';
type ConfirmAction = 'replace' | 'delete';

function isAdminDocumentArray(value: unknown): value is AdminDocument[] {
  return Array.isArray(value);
}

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

function searchKey(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr');
}

@Component({
  selector: 'kx-documents-page',
  imports: [
    AdminDatePipe, BadgeComponent, ButtonDirective, ConfirmDialogComponent, FileSizePipe, AdminIconComponent, RouterLink,
    StateViewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './documents-page.component.html',
  styleUrl: './documents-page.component.scss',
})
export class DocumentsPageComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  @ViewChild(ConfirmDialogComponent) private dialog?: ConfirmDialogComponent;

  protected readonly documents = signal<AdminDocument[]>([]);
  protected readonly state = signal<CatalogState>('loading');
  protected readonly filter = signal<DocumentFilter>('all');
  protected readonly query = signal('');
  protected readonly busyId = signal<string | null>(null);
  protected readonly successMessage = signal('');
  protected readonly errorMessage = signal('');
  protected readonly highlightedId = signal('');
  protected readonly pendingAction = signal<ConfirmAction | null>(null);
  protected readonly pendingDocument = signal<AdminDocument | null>(null);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly visibleDocuments = computed(() => {
    const filter = this.filter();
    const query = searchKey(this.query().trim());
    return this.documents().filter((document) => {
      if (filter === 'draft' && document.published) return false;
      if (filter === 'published' && !document.published) return false;
      if (!query) return true;
      const searchable = [
        document.subject.name,
        document.exam.name,
        document.track?.name ?? '',
        document.year.toString(),
        document.session,
      ].map(searchKey).join(' ');
      return searchable.includes(query);
    });
  });

  ngOnInit(): void {
    const createdId = this.route.snapshot.queryParamMap.get('created');
    if (createdId) {
      this.highlightedId.set(createdId);
      this.successMessage.set('Sujet créé en brouillon. Vous pouvez en vérifier l’aperçu puis le publier.');
    }
    this.loadDocuments();
  }

  protected loadDocuments(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    this.api.getDocuments().subscribe({
      next: (response: unknown) => {
        if (!isAdminDocumentArray(response)) {
          this.state.set('error');
          this.errorMessage.set('La réponse du serveur est invalide.');
          return;
        }
        this.documents.set(response);
        this.state.set(response.length ? 'success' : 'empty');
      },
      error: (error: unknown) => {
        this.state.set('error');
        this.errorMessage.set(problemMessage(error));
      },
    });
  }

  protected setFilter(value: DocumentFilter): void {
    this.filter.set(value);
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected startPublish(document: AdminDocument): void {
    this.runMutation(document.id, () => this.api.publish(document.id), 'Document publié. Visible sur le site d’ici une minute environ (cache).');
  }

  protected startUnpublish(document: AdminDocument): void {
    this.runMutation(document.id, () => this.api.unpublish(document.id), 'Document dépublié.');
  }

  protected startDelete(document: AdminDocument): void {
    this.pendingDocument.set(document);
    this.pendingAction.set('delete');
    this.selectedFile.set(null);
    this.dialog?.open();
  }

  protected onReplacementSelected(event: Event, document: AdminDocument): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    void validatePdfFile(file).then((error) => {
      if (error) {
        this.errorMessage.set(error);
        return;
      }
      this.pendingDocument.set(document);
      this.pendingAction.set('replace');
      this.selectedFile.set(file);
      this.dialog?.open();
    });
  }

  protected confirmAction(): void {
    const document = this.pendingDocument();
    const action = this.pendingAction();
    if (!document || !action || this.busyId()) return;

    if (action === 'delete') {
      this.runMutation(document.id, () => this.api.delete(document.id), 'Document supprimé.');
      return;
    }

    const file = this.selectedFile();
    if (!file) return;
    this.busyId.set(document.id);
    this.api.replaceFile(document.id, file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.Response) {
          this.successMessage.set('PDF remplacé. Visible sur le site d’ici une minute environ (cache).');
          this.selectedFile.set(null);
          this.loadDocumentsAfterAction(document.id);
        }
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.errorMessage.set(problemMessage(error));
      },
    });
  }

  protected confirmTitle(): string {
    return this.pendingAction() === 'delete' ? 'Supprimer ce brouillon ?' : 'Remplacer le PDF ?';
  }

  protected confirmMessage(): string {
    if (this.pendingAction() === 'delete') return 'Cette suppression est définitive.';
    const file = this.selectedFile();
    return file ? `Le fichier « ${file.name} » remplacera le PDF actuel.` : 'Le fichier actuel sera remplacé.';
  }

  private runMutation(id: string, operation: () => Observable<unknown>, success: string): void {
    if (this.busyId()) return;
    this.busyId.set(id);
    this.errorMessage.set('');
    operation().subscribe({
      next: () => {
        this.successMessage.set(success);
        this.loadDocumentsAfterAction(id);
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.errorMessage.set(problemMessage(error));
      },
    });
  }

  private loadDocumentsAfterAction(id: string): void {
    this.api.getDocuments().subscribe({
      next: (response: unknown) => {
        if (!isAdminDocumentArray(response)) {
          this.errorMessage.set('La réponse du serveur est invalide.');
        } else {
          this.documents.set(response);
          this.state.set(response.length ? 'success' : 'empty');
          this.highlightedId.set(id);
        }
        this.busyId.set(null);
      },
      error: (error: unknown) => {
        this.errorMessage.set(problemMessage(error));
        this.busyId.set(null);
      },
    });
  }
}
