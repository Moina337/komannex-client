import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, inject, input, output } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ButtonDirective } from '../../shared/ui/button/button.directive';

@Component({
  selector: 'kx-confirm-dialog',
  imports: [ButtonDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog aria-modal="true" [attr.aria-labelledby]="titleId" (close)="restoreFocus()"
      (keydown)="trapFocus($event)">
      <form method="dialog" class="dialog-content">
        <h2 [id]="titleId">{{ title() }}</h2>
        <p>{{ message() }}</p>
        <div class="actions">
          <button kxButton type="button" variant="secondary" (click)="close()">Annuler</button>
          <button kxButton type="button" [class.danger]="destructive()" (click)="confirm()">{{ confirmLabel() }}</button>
        </div>
      </form>
    </dialog>
  `,
  styles: `
    dialog { width: min(calc(100% - 32px), 440px); padding: 0; border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-card); color: var(--c-text); box-shadow: var(--shadow-lg); }
    dialog::backdrop { background: rgba(8, 18, 32, .58); }
    .dialog-content { padding: 24px; }
    h2 { margin: 0; color: var(--c-title); font: 800 20px/1.3 var(--font-title); }
    p { margin: 12px 0 24px; }
    .actions { display: flex; justify-content: flex-end; gap: 10px; }
    .actions button { min-height: 48px; }
    .danger { background: #b42318 !important; color: #fff !important; }
    .danger:hover { background: #8f1c13 !important; }
    button:focus-visible { outline: 3px solid var(--c-primary); outline-offset: 3px; }
  `,
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Confirmer');
  readonly destructive = input(false);
  readonly confirmed = output<void>();
  protected readonly titleId = `confirm-title-${Math.random().toString(36).slice(2)}`;
  private readonly document = inject(DOCUMENT);
  private previousFocus: HTMLElement | null = null;

  @ViewChild('dialog') private dialogRef?: ElementRef<HTMLDialogElement>;

  open(): void {
    const dialog = this.dialogRef?.nativeElement;
    if (!dialog || dialog.open) return;
    this.previousFocus = this.document.activeElement instanceof HTMLElement
      ? this.document.activeElement
      : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('button')?.focus();
  }

  protected close(): void {
    this.dialogRef?.nativeElement.close();
  }

  protected confirm(): void {
    this.confirmed.emit();
    this.close();
  }

  protected restoreFocus(): void {
    this.previousFocus?.focus();
    this.previousFocus = null;
  }

  protected trapFocus(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;
    const dialog = this.dialogRef?.nativeElement;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && this.document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && this.document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

}
