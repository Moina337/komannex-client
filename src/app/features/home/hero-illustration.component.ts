import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'kx-hero-illustration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-illustration.component.html',
  styleUrl: './hero-illustration.component.scss',
})
export class HeroIllustrationComponent {}
