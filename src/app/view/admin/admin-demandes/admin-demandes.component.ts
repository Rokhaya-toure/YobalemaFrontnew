import { NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AdminService, DemandeConducteur } from '../../../core/services/admin.service';
import { messageFromError } from '../../../core/utils/http-error';

type Filtre = 'EN_ATTENTE' | 'TOUTES';

/** Accepte un tableau ou un objet qui contient un tableau (ex. { total, items: [...] }). */
function enListe<T>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (v && typeof v === 'object') {
    for (const val of Object.values(v as Record<string, unknown>)) {
      if (Array.isArray(val)) return val as T[];
    }
  }
  return [];
}

@Component({
  selector: 'app-admin-demandes',
  standalone: true,
  imports: [NgClass],
  templateUrl: './admin-demandes.component.html',
})
export class AdminDemandesComponent implements OnInit {
  private readonly api = inject(AdminService);

  readonly demandes = signal<DemandeConducteur[]>([]);
  readonly filtre = signal<Filtre>('EN_ATTENTE');
  readonly chargement = signal(true);
  readonly message = signal('');
  readonly erreur = signal('');

  /** Demande en cours de rejet + motif saisi. */
  readonly rejetId = signal<number | null>(null);
  readonly motif = signal('');

  readonly affichees = computed(() =>
    this.filtre() === 'TOUTES' ? this.demandes() : this.demandes().filter((d) => this.enAttente(d)),
  );
  readonly nbEnAttente = computed(() => this.demandes().filter((d) => this.enAttente(d)).length);

  // Pagination
  readonly tailles = [5, 10, 20, 50];
  readonly taillePage = signal(10);
  readonly page = signal(1);

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.affichees().length / this.taillePage())));
  // Reste valide même si la liste rétrécit (demande acceptée ou refusée)
  readonly pageCourante = computed(() => Math.min(this.page(), this.totalPages()));

  readonly debut = computed(() => (this.pageCourante() - 1) * this.taillePage());
  readonly fin = computed(() => Math.min(this.debut() + this.taillePage(), this.affichees().length));
  readonly demandesPage = computed(() => this.affichees().slice(this.debut(), this.fin()));

  // Ex. : 1 … 4 5 6 … 12 (null représente « … »)
  readonly numeros = computed<(number | null)[]>(() => {
    const total = this.totalPages();
    const courante = this.pageCourante();
    const visibles = Array.from({ length: total }, (_, i) => i + 1)
      .filter((n) => n === 1 || n === total || Math.abs(n - courante) <= 1);
    return visibles.flatMap((n, i) => (i > 0 && n - visibles[i - 1] > 1 ? [null, n] : [n]));
  });

  ngOnInit(): void { this.charger(); }

  changerFiltre(f: Filtre): void {
    this.filtre.set(f);
    this.page.set(1);
    this.annulerRejet();
  }

  changerTaille(valeur: string): void {
    this.taillePage.set(Number(valeur));
    this.page.set(1);
    this.annulerRejet();
  }

  allerA(n: number): void {
    this.page.set(Math.min(Math.max(n, 1), this.totalPages()));
    this.annulerRejet();
  }

  charger(): void {
    this.chargement.set(true);
    this.erreur.set('');
    this.api.demandes().subscribe({
      next: (r) => { this.demandes.set(enListe<DemandeConducteur>(r)); this.chargement.set(false); },
      error: (err: unknown) => {
        this.demandes.set([]);
        this.chargement.set(false);
        this.erreur.set(messageFromError(err, 'Impossible de charger les demandes.'));
      },
    });
  }

  valider(d: DemandeConducteur): void {
    if (!confirm(`Valider la demande de ${this.nom(d)} ? Cet utilisateur deviendra conducteur.`)) return;
    this.api.validerDemande(d.id).subscribe({
      next: () => { this.message.set(`${this.nom(d)} est maintenant conducteur.`); this.charger(); },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  ouvrirRejet(d: DemandeConducteur): void {
    this.rejetId.set(d.id);
    this.motif.set('');
  }

  annulerRejet(): void {
    this.rejetId.set(null);
    this.motif.set('');
  }

  confirmerRejet(d: DemandeConducteur): void {
    const motif = this.motif().trim();
    if (!motif) { this.message.set('Indiquez un motif de rejet.'); return; }
    this.api.rejeterDemande(d.id, motif).subscribe({
      next: () => {
        this.message.set('Demande rejetée.');
        this.annulerRejet();
        this.charger();
      },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  private norm(s: string | undefined): string { return (s ?? '').toUpperCase().replace(/[\s-]/g, '_'); }
  enAttente(d: DemandeConducteur): boolean { return this.norm(d.statut) === 'EN_ATTENTE'; }
  estValide(d: DemandeConducteur): boolean { return this.norm(d.statut) === 'VALIDE'; }

  libelle(d: DemandeConducteur): string {
    if (d.statutLabel) return d.statutLabel;
    return this.enAttente(d) ? 'En attente' : this.estValide(d) ? 'Validée' : 'Rejetée';
  }
  classe(d: DemandeConducteur): string {
    return this.enAttente(d) ? 'bg-yellow-100 text-yellow-800'
      : this.estValide(d) ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800';
  }
  nom(d: DemandeConducteur): string {
    const u = d.utilisateur;
    return `${u?.prenom ?? ''} ${u?.nom ?? ''}`.trim() || 'Utilisateur';
  }
  date(v?: string | null): string {
    if (!v) return '—';
    const d = new Date(v);
    return isNaN(d.getTime()) ? v : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}