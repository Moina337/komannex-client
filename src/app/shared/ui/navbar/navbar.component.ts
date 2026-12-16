import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '../button/button.directive';
import { IconComponent } from '../icon/icon.component';

interface NavLink { label: string; fragment?: string; }
const LINKS: NavLink[] = [
  { label: 'Accueil' },
  { label: 'Examens', fragment: 'examens' },
  { label: 'Annales', fragment: 'derniers' },
  { label: 'À propos', fragment: 'apropos' },
];

@Component({
  selector: 'kx-navbar',
  imports: [RouterLink, NgOptimizedImage, IconComponent, ButtonDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  protected readonly links = LINKS;
  /** Aucun compte n'est requis : Connexion / S'inscrire sont masqués par défaut. */
  readonly showAuth = input(false);
  protected readonly open = signal(false);
  protected close() { this.open.set(false); }
}
