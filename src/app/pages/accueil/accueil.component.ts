import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { PanierService } from '../../services/panier.service';
import { PromotionService } from '../../services/promotion.service';
import { Subject, takeUntil } from 'rxjs';
import { Produit } from '../../models/produit';
import { ToastService } from '../../services/toast.service';
import { ProduitService } from '../../services/produit.service';

interface Slide {
  title: string;
  subtitle: string;
  image: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  image: string;
  category: string;
  rating?: boolean;
}

interface ProductTab {
  label: string;
  value: string;
}

interface SocialLink {
  name: string;
  icon: string;
  url: string;
}

@Component({
  selector: 'app-accueil',
 imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.css']
})
export class AccueilComponent implements OnInit, OnDestroy {
  selectedProduct: Produit | null = null;
modalQuantity: number = 1;
  wishlistItems: Set<number> = new Set();
  addingToCartItems: Set<number> = new Set();
  // Mobile menu
  isMobileMenuOpen = false;

  // ─── Produits ───
  products: Produit[] = [];
  isLoadingProducts = false;
  errorProducts     = false;

  // Search
  searchQuery = '';

  // Currency and Language
  selectedCurrency = 'USD';
  selectedLanguage = 'en';

  // Wishlist and Cart
  isWishlistActive = false;
  cartItemsCount = 2;

  // Newsletter
  newsletterEmail = '';

  // Hero Carousel
  currentSlide = 0;
  private slideInterval: any;

  slides: Slide[] = [
    {
      title: 'SPICEBOMB<br>DIGITAL ART FOR MEN',
      subtitle: 'Viktor&Rolf Spices Up The Holiday Season With The Spicebomb Holiday Limited-edition Eau De Toilette Spray.',
      image: 'produit1.jpg'
    },
    {
      title: 'NEW COLLECTION<br>SUMMER FRAGRANCES',
      subtitle: 'Discover our exclusive summer collection with fresh and vibrant scents perfect for the season.',
      image: 'produit2.jpg'
    },
    {
      title: 'LUXURY PERFUMES<br>FOR EVERY OCCASION',
      subtitle: 'Explore our curated selection of premium fragrances from the world\'s finest perfume houses.',
      image: 'produit3.jpg'
    }
  ];

  // Product Tabs
  activeTab = 'women';
  
  productTabs: ProductTab[] = [
    { label: 'FEMME', value: 'women' },
    { label: 'HOMME', value: 'men' },
    { label: 'Coffrets avantage & cadeaux', value: 'gifts' }
  ];

  constructor(
    private produitService: ProduitService,
    private panierService:  PanierService,
    private router:         Router,
    private toastService: ToastService,
    private promotionService: PromotionService,
  ) {}

  // Products
 loadProducts(): void {
    this.isLoadingProducts = true;
    this.errorProducts     = false;

    this.produitService.getProduits({ per_page: 12 })
      .subscribe({
        next: (res: any) => {
          this.products          = Array.isArray(res) ? res : (res?.data ?? []);
          this.isLoadingProducts = false;
        },
        error: (err) => {
          console.error('Erreur chargement produits :', err);
          this.isLoadingProducts = false;
          this.errorProducts     = true;
        }
      });
  }

  // Social Links
  socialLinks: SocialLink[] = [
    { name: 'Facebook', icon: 'f', url: '#' },
    { name: 'Twitter', icon: '🐦', url: '#' },
    { name: 'Google Plus', icon: 'g+', url: '#' },
    { name: 'Instagram', icon: '📷', url: '#' },
    { name: 'YouTube', icon: '▶', url: '#' }
  ];

  // Footer Links
  footerLinks: string[] = [
    'Term of Uses',
    'Privacy',
    'Shipping',
    'Policy'
  ];


  ngOnInit(): void {
    this.startCarousel();
  }

  ngOnDestroy(): void {
    this.stopCarousel();
  }

  // Mobile Menu
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  // Search
  onSearch(): void {
    console.log('Searching for:', this.searchQuery);
    // Implement search logic here
  }

  // Wishlist
  toggleWishlist(): void {
    this.isWishlistActive = !this.isWishlistActive;
    console.log('Wishlist toggled:', this.isWishlistActive);
  }

  // Cart
  openCart(): void {
    console.log('Opening cart');
    this.router.navigate(['/panier']);
    // Implement cart modal logic here
  }

  // User Menu
  openUserMenu(): void {
    console.log('Opening user menu');
    // Implement user menu logic here
  }

  // Hero Carousel
  startCarousel(): void {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopCarousel(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
    this.stopCarousel();
    this.startCarousel();
  }

  onShopNow(): void {
    console.log('Shop Now clicked');
    // Navigate to shop page or scroll to products
  }

  // Product Tabs
  selectTab(tab: string): void {
    this.activeTab = tab;
    console.log('Selected tab:', tab);
  }

  get filteredProducts(): Produit[] {
    if (this.activeTab === 'gifts') {
      return this.products.filter(p => p.prixPromo);
    }
    return this.products.filter(p => p.categorie?.nom === this.activeTab);
  }

  getReduction(product: Produit): number {
    if (!product.prixPromo) return 0;
    return Math.round((1 - product.prixPromo / product.prix) * 100);
  }
  // Product Actions
  viewProduct(produit: Produit): void {
    console.log('Viewing product:', produit.nom);
    // Navigate to product detail page
  }

  // Newsletter
  onNewsletterSubmit(): void {
    if (this.validateEmail(this.newsletterEmail)) {
      console.log('Newsletter subscription:', this.newsletterEmail);
      alert(`Thank you for subscribing with: ${this.newsletterEmail}`);
      this.newsletterEmail = '';
    } else {
      alert('Please enter a valid email address');
    }
  }

  private validateEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // Méthodes Wishlist
isInWishlist(productId: number): boolean {
    return this.wishlistItems.has(productId);
}

toggleProductWishlist(event: Event, produit: Produit): void {
    event.stopPropagation();
    
    if (this.wishlistItems.has(produit.id!)) {
        this.wishlistItems.delete(produit.id!);
        console.log('Removed from wishlist:', produit.nom);
    } else {
        this.wishlistItems.add(produit.id!);
        console.log('Added to wishlist:', produit.nom);
    }
}

// Méthodes Cart
isAddingToCart(productId: number): boolean {
    return this.addingToCartItems.has(productId);
}

addToCart(product: Produit): void {
    if (product.statut === 'EN_RUPTURE') return;
    this.panierService.ajouterProduit(product);
    this.toastService.show(`✓ ${product.nom} ajouté au panier`);
  }

// Ouvrir le modal Quick View
quickView(event: Event, produit: Produit): void {
    event.stopPropagation();
    this.selectedProduct = produit;
    this.modalQuantity = 1;
    document.body.style.overflow = 'hidden'; // Empêcher le scroll du body
}

// Fermer le modal
closeQuickView(): void {
    this.selectedProduct = null;
    this.modalQuantity = 1;
    document.body.style.overflow = 'auto';
}

// Augmenter la quantité
increaseQuantity(): void {
    if (this.modalQuantity < 10) {
        this.modalQuantity++;
    }
}

// Diminuer la quantité
decreaseQuantity(): void {
    if (this.modalQuantity > 1) {
        this.modalQuantity--;
    }
}

// Ajouter au panier depuis le modal
addToCartFromModal(): void {
    if (this.selectedProduct) {
        this.addingToCartItems.add(this.selectedProduct.id!);
        
        setTimeout(() => {
            this.addingToCartItems.delete(this.selectedProduct!.id!);
            this.cartItemsCount += this.modalQuantity;
            console.log(`Added ${this.modalQuantity}x ${this.selectedProduct!.nom} to cart`);
            
            // Fermer le modal après l'ajout
            this.closeQuickView();
        }, 1000);
    }
}

// Toggle wishlist depuis le modal
toggleProductWishlistFromModal(): void {
    if (this.selectedProduct) {
        const event = new Event('click');
        this.toggleProductWishlist(event, this.selectedProduct);
    }
}

// Description du produit (à personnaliser)
getProductDescription(produit: Produit): string {
    return `Experience the captivating scent of ${produit.nom}. This ${produit.categorie?.nom}'s fragrance combines sophisticated notes to create an unforgettable signature. Perfect for any occasion, this premium perfume offers long-lasting wear and an elegant aroma that turns heads.`;
}

// Partager le produit
shareProduct(platform: string): void {
    console.log(`Sharing product on ${platform}`);
    // Implémenter la logique de partage selon la plateforme
    const url = window.location.href;
    const text = `Check out ${this.selectedProduct?.nom}!`;
    
    switch(platform) {
        case 'facebook':
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
            break;
        case 'twitter':
            window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
            break;
        case 'pinterest':
            window.open(`https://pinterest.com/pin/create/button/?url=${url}&description=${text}`, '_blank');
            break;
    }
}
}