import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subject, Subscription, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { ProduitService } from '../../services/produit.service';
import { CategorieService } from '../../services/categorie.service';
import { Produit, ProduitFilters } from '../../models/produit';
import { Categorie } from '../../models/categorie';

interface SortOption {
  value: string;
  label: string;
  sort: string;
  order: 'asc' | 'desc';
}

@Component({
  selector: 'app-produit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produit.component.html',
  styleUrls: ['./produit.component.css']
})
export class ProduitComponent implements OnInit, OnDestroy {

  // ── Endpoints (à adapter selon votre configuration / environment.ts) ──
  private readonly apiUrl = '/api/produits';
  private readonly categoriesUrl = '/api/categories';

  // ── Données ──
  produits: Produit[] = [];
  categories: Categorie[] = [];
  marques: string[] = [];

  loading = false;
  error: string | null = null;

  // ── Pagination ──
  currentPage = 1;
  lastPage = 1;
  total = 0;
  from = 0;
  to = 0;
  perPage = 12;

  // ── État des filtres ──
  filters: ProduitFilters = {
    page: 1,
    per_page: this.perPage,
    sort: 'created_at',
    order: 'desc'
  };

  searchTerm = '';
  selectedCategorie = '';
  selectedMarque = '';
  prixMin: number | null = null;
  prixMax: number | null = null;
  enPromo = false;
  selectedSort = 'recent';
  showFiltersPanel = false;

  readonly sortOptions: SortOption[] = [
    { value: 'recent', label: 'Nouveautés', sort: 'created_at', order: 'desc' },
    { value: 'price_asc', label: 'Prix croissant', sort: 'prix', order: 'asc' },
    { value: 'price_desc', label: 'Prix décroissant', sort: 'prix', order: 'desc' },
    { value: 'name_asc', label: 'Nom A → Z', sort: 'nom', order: 'asc' },
    { value: 'rating', label: 'Meilleures notes', sort: 'note', order: 'desc' }
  ];

  // ── Modal / aperçu rapide ──
  selectedProduit: Produit | null = null;
  showModal = false;
  modalQuantity = 1;
  activeImageIndex = 0;

  // ── Wishlist / panier (feedback UI) ──
  wishlist = new Set<number>();
  addingToCart = new Set<number>();
  cartToast = '';

  // ── Menu mobile (navbar) ──
  mobileMenuOpen = false;
   private destroy$     = new Subject<void>();

  private searchSubject = new Subject<string>();
  private searchSub?: Subscription;
  private toastTimeout?: ReturnType<typeof setTimeout>;

  constructor(private produitService: ProduitService, private categorieService: CategorieService) {}

  ngOnInit(): void {
    this.searchSub = this.searchSubject
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(term => {
        this.filters.search = term ? term : undefined;
        this.filters.page = 1;
        this.loadProduits();
      });

    this.loadCategories();
    this.loadProduits();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
  }

  // ── Chargement des données ──

  loadCategories(): void {
this.categorieService.getAll().subscribe({
      next: (res: any) => {
        const cats = Array.isArray(res) ? res : (res?.data ?? []);
        this.categories = cats.map((c: any) => c.nom);
      },
      error: () => {
      }
    });
  }

  loadProduits(): void {
    this.loading = true;
    this.error = null;

    let params = new HttpParams();
    Object.entries(this.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    this.produitService.getProduits().pipe(takeUntil(this.destroy$))
      .subscribe(res => {
        this.loading = false;
        if (!res) return;
        this.produits = res.data;
        this.currentPage = res.current_page;
        this.lastPage = res.last_page;
        this.total = res.total;
        this.from = res.from;
        this.to = res.to;
        this.updateMarquesFromResults();
      });
  }

  private updateMarquesFromResults(): void {
    const set = new Set(this.marques);
    this.produits.forEach(p => { if (p.marque) set.add(p.marque); });
    this.marques = Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  // ── Filtres & recherche ──

  onSearchInput(value: string): void {
    this.searchTerm = value;
    this.searchSubject.next(value.trim());
  }

  onCategorieChange(): void {
    this.filters.categorie = this.selectedCategorie || undefined;
    this.filters.page = 1;
    this.loadProduits();
  }

  onMarqueChange(): void {
    this.filters.marque = this.selectedMarque || undefined;
    this.filters.page = 1;
    this.loadProduits();
  }

  applyPriceFilter(): void {
    this.filters.prix_min = this.prixMin ?? undefined;
    this.filters.prix_max = this.prixMax ?? undefined;
    this.filters.page = 1;
    this.loadProduits();
  }

  onPromoToggle(): void {
    this.filters.en_promo = this.enPromo ? 1 : undefined;
    this.filters.page = 1;
    this.loadProduits();
  }

  onSortChange(): void {
    const opt = this.sortOptions.find(o => o.value === this.selectedSort);
    if (!opt) return;
    this.filters.sort = opt.sort;
    this.filters.order = opt.order;
    this.filters.page = 1;
    this.loadProduits();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategorie = '';
    this.selectedMarque = '';
    this.prixMin = null;
    this.prixMax = null;
    this.enPromo = false;
    this.selectedSort = 'recent';
    this.filters = { page: 1, per_page: this.perPage, sort: 'created_at', order: 'desc' };
    this.loadProduits();
  }

  get hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.selectedCategorie || this.selectedMarque ||
      this.prixMin || this.prixMax || this.enPromo);
  }

  toggleFiltersPanel(): void {
    this.showFiltersPanel = !this.showFiltersPanel;
  }

  // ── Pagination ──

  goToPage(page: number): void {
    if (page < 1 || page > this.lastPage || page === this.currentPage) return;
    this.filters.page = page;
    this.loadProduits();
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.lastPage, this.currentPage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  // ── Aperçu rapide (modal) ──

  openQuickView(produit: Produit): void {
    this.selectedProduit = produit;
    this.modalQuantity = 1;
    this.activeImageIndex = 0;
    this.showModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedProduit = null;
    document.body.style.overflow = '';
  }

  setActiveImage(index: number): void {
    this.activeImageIndex = index;
  }

  incrementQty(): void {
    if (this.selectedProduit && this.modalQuantity < this.selectedProduit.stock) {
      this.modalQuantity++;
    }
  }

  decrementQty(): void {
    if (this.modalQuantity > 1) this.modalQuantity--;
  }

  // ── Actions produit ──

  addToCart(produit: Produit, quantity: number = 1): void {
    if (!produit.id || this.isOutOfStock(produit)) return;
    this.addingToCart.add(produit.id);
    // TODO: brancher sur le vrai service panier (CartService.add(produit, quantity))
    setTimeout(() => {
      if (produit.id) this.addingToCart.delete(produit.id);
      this.showToast(`${produit.nom} ajouté au panier`);
    }, 500);
  }

  isAddingToCart(produit: Produit): boolean {
    return produit.id ? this.addingToCart.has(produit.id) : false;
  }

  toggleWishlist(produit: Produit, event?: Event): void {
    event?.stopPropagation();
    if (!produit.id) return;
    if (this.wishlist.has(produit.id)) {
      this.wishlist.delete(produit.id);
    } else {
      this.wishlist.add(produit.id);
    }
  }

  isInWishlist(produit: Produit): boolean {
    return produit.id ? this.wishlist.has(produit.id) : false;
  }

  private showToast(message: string): void {
    this.cartToast = message;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => this.cartToast = '', 2500);
  }

  // ── Aides d'affichage ──

  getStars(note: number): number[] {
    return Array.from({ length: 5 }, (_, i) => (i < Math.round(note) ? 1 : 0));
  }

  getDiscountPercent(produit: Produit): number {
    if (produit.prixPromo && produit.prix > 0 && produit.prixPromo < produit.prix) {
      return Math.round(((produit.prix - produit.prixPromo) / produit.prix) * 100);
    }
    return 0;
  }

  getMainImage(produit: Produit, index: number = -1): string {
    const placeholder = 'assets/images/placeholder-produit.png';
    if (index >= 0 && produit.images && produit.images[index]) {
      return produit.images[index].chemin;
    }
    if (produit.image_primaire?.chemin) return produit.image_primaire.chemin;
    if (produit.images?.length) {
      const primary = produit.images.find(img => img.isPrimary);
      return (primary || produit.images[0]).chemin;
    }
    return placeholder;
  }

  isOutOfStock(produit: Produit): boolean {
    return produit.statut === 'EN_RUPTURE' || produit.stock <= 0;
  }

  isLowStock(produit: Produit): boolean {
    return !this.isOutOfStock(produit) && produit.stock <= produit.seuilAlerteStock;
  }

  trackByProduitId(index: number, produit: Produit): number | string {
    return produit.id ?? index;
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }
}