import { Component, computed, Input, signal } from '@angular/core';
import { LIEUX } from '../../core/data/lieux';

const norm = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

@Component({
  selector: 'app-lieu-input',
  standalone: true,
  template: `
    <div class="relative">
      <input type="text" autocomplete="off" [placeholder]="placeholder" [value]="texte()"
             (input)="saisir($any($event.target).value)"
             (focus)="ouvert.set(true)" (blur)="ouvert.set(false)" (keydown)="clavier($event)"
             class="mt-1 w-full rounded-lg border border-slate-200 px-4 py-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20">
      @if (ouvert() && suggestions().length) {
        <ul class="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-auto rounded-xl bg-white py-1 text-slate-800 shadow-lg ring-1 ring-slate-200">
          @for (s of suggestions(); track s; let i = $index) {
            <li (mousedown)="choisir(s, $event)" (mouseenter)="actif.set(i)"
                class="cursor-pointer px-4 py-2 text-sm" [class.bg-slate-100]="i === actif()">{{ s }}</li>
          }
        </ul>
      }
    </div>
  `,
})
export class LieuInputComponent {
  @Input() placeholder = '';
  /** Valeur de départ (par exemple depuis l'URL). */
  @Input() set valeur(v: string | null | undefined) { this.texte.set(v ?? ''); }

  readonly texte = signal('');
  readonly ouvert = signal(false);
  readonly actif = signal(-1);

  /** Permet aux formulaires de lire `d.value` avec une référence #d. */
  get value(): string { return this.texte(); }

  readonly suggestions = computed(() => {
    const q = norm(this.texte());
    if (!q) return LIEUX.slice(0, 8);
    const debut = LIEUX.filter((l) => norm(l).startsWith(q));
    const contient = LIEUX.filter((l) => !norm(l).startsWith(q) && norm(l).includes(q));
    return [...debut, ...contient].slice(0, 8);
  });

  saisir(v: string): void {
    this.texte.set(v);
    this.actif.set(-1);
    this.ouvert.set(true);
  }

  choisir(lieu: string, e?: Event): void {
    e?.preventDefault(); // garde le focus dans le champ
    this.texte.set(lieu);
    this.ouvert.set(false);
    this.actif.set(-1);
  }

  clavier(e: KeyboardEvent): void {
    const n = this.suggestions().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.ouvert.set(true);
      this.actif.set(Math.min(n - 1, this.actif() + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.actif.set(Math.max(0, this.actif() - 1));
    } else if (e.key === 'Enter' && this.ouvert() && this.actif() >= 0) {
      e.preventDefault(); // choisit la suggestion au lieu d'envoyer le formulaire
      this.choisir(this.suggestions()[this.actif()]);
    } else if (e.key === 'Escape') {
      this.ouvert.set(false);
    }
  }
}