import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterModule } from '@angular/router';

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
  imports: [
     CommonModule,
  FormsModule,
  RouterModule  
  ],
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.css']
})
export class AccueilComponent implements OnInit, OnDestroy {
  selectedProduct: Product | null = null;
modalQuantity: number = 1;
  wishlistItems: Set<number> = new Set();
  addingToCartItems: Set<number> = new Set();
  // Mobile menu
  isMobileMenuOpen = false;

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

  // Products
  products: Product[] = [
    {
      id: 1,
      name: '58 Original Axiotes',
      price: 360.00,
      image: 'produit4.jpg',
      category: 'men'
    },
    {
      id: 2,
      name: 'Bright Crystal',
      price: 235.00,
      image: 'produit5.jpg',
      category: 'women'
    },
    {
      id: 3,
      name: 'CHANCE EAU TENDRE',
      price: 340.00,
      image: 'produit6.jpg',
      category: 'women',
      rating: true
    },
    {
      id: 4,
      name: 'COCO MADEMOISELLE Eau De Parfum',
      price: 256.00,
      image: 'produit7.jpg',
      category: 'women'
    },
    {
      id: 5,
      name: 'Flowerbomb',
      price: 400.00,
      oldPrice: 500.00,
      discount: 20,
      image: 'produit8.jpg',
      category: 'women'
    },
    {
      id: 6,
      name: 'I\'RACHE Eau De Toilette',
      price: 363.00,
      image: 'produit9.jpg',
      category: 'women'
    },
    {
      id: 7,
      name: 'J\'adore Eau De Parfum',
      price: 563.00,
      image: 'produit10.jpg',
      category: 'women'
    },
    {
      id: 8,
      name: 'La Vie Est Belle',
      price: 354.00,
      image: 'produit11.jpg',
      category: 'women'
    },
    {
      id: 9,
      name: 'Nirvana Bourbon',
      price: 123.00,
      oldPrice: 200.00,
      discount: 38,
      image: 'produit12.jpg',
      category: 'women'
    },
    {
      id: 10,
      name: 'Soleil Blanc',
      price: 354.00,
      oldPrice: 600.00,
      discount: 41,
      image: 'produit13.jpg',
      category: 'women'
    },
    {
      id: 11,
      name: 'Tobacco Vanille',
      price: 325.00,
      image: 'produit14.jpg',
      category: 'men'
    },
    {
      id: 12,
      name: 'Yves Saint Laurent',
      price: 635.00,
      image: 'produit15.jpg',
      category: 'men'
    }
  ];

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

  constructor(private router: Router) { }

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

  get filteredProducts(): Product[] {
    if (this.activeTab === 'gifts') {
      return this.products.filter(p => p.discount);
    }
    return this.products.filter(p => p.category === this.activeTab);
  }

  // Product Actions
  viewProduct(product: Product): void {
    console.log('Viewing product:', product.name);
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

toggleProductWishlist(event: Event, product: Product): void {
    event.stopPropagation();
    
    if (this.wishlistItems.has(product.id)) {
        this.wishlistItems.delete(product.id);
        console.log('Removed from wishlist:', product.name);
    } else {
        this.wishlistItems.add(product.id);
        console.log('Added to wishlist:', product.name);
    }
}

// Méthodes Cart
isAddingToCart(productId: number): boolean {
    return this.addingToCartItems.has(productId);
}

addToCart(event: Event, product: Product): void {
    event.stopPropagation();
    
    // Simuler l'ajout au panier avec délai
    this.addingToCartItems.add(product.id);
    
    setTimeout(() => {
        this.addingToCartItems.delete(product.id);
        this.cartItemsCount++;
        console.log('Added to cart:', product.name);
        
        // Afficher une notification (optionnel)
        // this.showNotification('Product added to cart!');
    }, 1000);
}


// Ouvrir le modal Quick View
quickView(event: Event, product: Product): void {
    event.stopPropagation();
    this.selectedProduct = product;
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
        this.addingToCartItems.add(this.selectedProduct.id);
        
        setTimeout(() => {
            this.addingToCartItems.delete(this.selectedProduct!.id);
            this.cartItemsCount += this.modalQuantity;
            console.log(`Added ${this.modalQuantity}x ${this.selectedProduct!.name} to cart`);
            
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
getProductDescription(product: Product): string {
    return `Experience the captivating scent of ${product.name}. This ${product.category}'s fragrance combines sophisticated notes to create an unforgettable signature. Perfect for any occasion, this premium perfume offers long-lasting wear and an elegant aroma that turns heads.`;
}

// Partager le produit
shareProduct(platform: string): void {
    console.log(`Sharing product on ${platform}`);
    // Implémenter la logique de partage selon la plateforme
    const url = window.location.href;
    const text = `Check out ${this.selectedProduct?.name}!`;
    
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