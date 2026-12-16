import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { CatalogService } from '../../core/services/catalog.service';
import { SEARCH_ALIASES } from '../../core/config/search-aliases';
import { PdfDocument } from '../../core/models/models';
import { DocumentCardComponent } from '../../shared/ui/document-card/document-card.component';
import { SearchBarComponent } from '../../shared/ui/search-bar/search-bar.component';
import { StateViewComponent } from '../../shared/ui/state-view/state-view.component';
import { CatalogState } from '../../core/models/models';

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function searchTerms(query: string): string[] {
  let expanded = normalize(query).replace(/\s+/g, ' ').trim();
  for (const group of SEARCH_ALIASES) {
    for (const alias of [...group.aliases].sort((a, b) => b.length - a.length)) {
      const normalizedAlias = normalize(alias).replace(/\s+/g, ' ').trim();
      expanded = expanded.replace(
        new RegExp(`(^|\\s)${escapeRegExp(normalizedAlias)}(?=\\s|$)`, 'g'),
        (_match, prefix: string) => `${prefix} ${group.canonical}`,
      );
    }
  }
  return expanded.split(/\s+/).filter(Boolean);
}

function matches(document: PdfDocument, terms: string[]): boolean {
  const fields = [
    document.subject.name,
    document.subject.id,
    document.exam.name,
    document.exam.id,
    document.track?.name ?? '',
    document.track?.id ?? '',
    String(document.year),
  ].map(normalize);
  return terms.every((term) => fields.some((field) => field.includes(term)));
}

@Component({
  selector: 'kx-search-results',
  imports: [DocumentCardComponent, SearchBarComponent, StateViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-results.component.html',
  styleUrl: './search-results.component.scss',
})
export class SearchResultsComponent {
  readonly q = input<string | undefined>();
  protected readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const terms = searchTerms(this.query());
    return this.catalog.documents()
      .filter((document) => matches(document, terms))
      .sort((a, b) => b.year - a.year);
  });
  protected readonly viewState = computed<CatalogState>(() => {
    const state = this.catalog.state();
    return state === 'success' && !this.results().length ? 'empty' : state;
  });

  constructor() {
    effect(() => this.query.set(this.q() ?? ''));
    effect(() => {
      const query = this.query().trim();
      this.title.setTitle(query ? `Recherche : ${query} — KOMANNEX` : 'Recherche — KOMANNEX');
    });
  }

  protected onSearch(query: string): void {
    this.query.set(query);
    void this.router.navigate(['/recherche'], {
      queryParams: { q: query || null },
      replaceUrl: true,
    });
  }
}
