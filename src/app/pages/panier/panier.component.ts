import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PanierService } from '../../services/panier.service';
import { ProduitService } from '../../services/produit.service';
import { PromotionService } from '../../services/promotion.service';
import { ProduitPanier } from '../../models/produit-panier';
import { Subscription } from 'rxjs';
import { Produit } from '../../models/produit';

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

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-panier',
  imports: [
     CommonModule,
  FormsModule,
  RouterModule  
  ],
  templateUrl: './panier.component.html',
  styleUrls: ['./panier.component.css']
})
export class PanierComponent implements OnInit {
  // Mobile menu
  isMobileMenuOpen = false;

  // Cart items
  cartItems: ProduitPanier[] = [];

  // Coupon
  couponCode = '';
  appliedCoupon = '';
  discountAmount = 0;

  discount         = 0;

  // Shipping
  selectedShipping = 'free';
  shippingCost = 0;

   constructor(
    private router:           Router,
    private panierService:    PanierService,
    private produitService:   ProduitService,
    private promotionService: PromotionService
  ) {}

    private subscription = new Subscription();


  ngOnInit(): void {
     this.cartItems = this.panierService.getProduits();
    this.subscription.add(
      this.panierService.getNombreProduits().subscribe(() => {
        this.cartItems = this.panierService.getProduits();
      })
    );
  }


  
  // Toggle mobile menu
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  // Obtenir le nombre total d'items
  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantite, 0);
  }

   formatPrix(montant: number | string): string {
    if (!montant) return '0 Fr';
    const nombre = typeof montant === 'string' ? parseFloat(montant) : montant;
    if (isNaN(nombre)) return '0 Fr';
    return nombre.toLocaleString('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }) + ' Fr';
  }

  // Obtenir le total d'un item
   getItemTotal(item: ProduitPanier): string {
    let prix = 0;
    if (item.type === 'PRODUIT' && item.produit) {
      prix = Number(item.produit.prixPromo ?? item.produit.prix) * item.quantite;
    } 
    return this.formatPrix(prix);
  }

  // Obtenir le sous-total
 get subtotal(): number {
    return this.panierService.getTotal();
  }

  // Obtenir la taxe (10%)
  getTax(): number {
    const subtotal = this.subtotal;
    const afterDiscount = subtotal - this.discountAmount;
    return afterDiscount * 0.10;
  }

  get shipping(): number {
    return this.subtotal >= 50000 ? 0 : 2000;
  }

  // Obtenir le total final
  getTotal(): number {
    return this.subtotal+ this.shipping - this.discount;
  }

  // Augmenter la quantité
 increaseQuantity(item: ProduitPanier): void {
    this.panierService.modifierQuantite(item, item.quantite + 1);
  }

  // Diminuer la quantité
 decreaseQuantity(item: ProduitPanier): void {
    if (item.quantite <= 1) {
      this.removeItem(item);
    } else {
      this.panierService.modifierQuantite(item, item.quantite - 1);
    }
  }

  // Mettre à jour la quantité manuellement
 updateQuantity(item: ProduitPanier, quantite: number): void {
    const q = Math.max(1, Number(quantite));
    this.panierService.modifierQuantite(item, q);
  }

  // Supprimer un item
  removeItem(item: ProduitPanier): void {
    this.panierService.retirerItem(item);
  }

  // Appliquer un coupon
  applyCoupon(): void {
    const code = this.couponCode.trim().toUpperCase();
    
    if (!code) {
      alert('Please enter a coupon code');
      return;
    }

    // Simulation de validation de coupon
    const coupons: { [key: string]: number } = {
      'SAVE10': 10,
      'SAVE20': 20,
      'MILANO25': 25,
      'WELCOME15': 15
    };

    if (coupons[code]) {
      const subtotal = this.subtotal;
      this.discountAmount = subtotal * (coupons[code] / 100);
      this.appliedCoupon = code;
      alert(`Coupon ${code} applied! You saved $${this.discountAmount.toFixed(2)}`);
    } else {
      alert('Invalid coupon code');
      this.discountAmount = 0;
      this.appliedCoupon = '';
    }
    
    this.couponCode = '';
  }

  // Mettre à jour les frais de livraison
  updateShipping(): void {
    switch (this.selectedShipping) {
      case 'free':
        this.shippingCost = 0;
        break;
      case 'standard':
        this.shippingCost = 15;
        break;
      case 'express':
        this.shippingCost = 30;
        break;
      default:
        this.shippingCost = 0;
    }
  }

  // Mettre à jour le panier
  updateCart(): void {
    this.saveCart();
    alert('Cart updated successfully!');
  }

  // Sauvegarder le panier (localStorage ou service)
  private saveCart(): void {
    // Dans une vraie application, utiliser un service
    // Pour l'instant, on utilise localStorage
    try {
      localStorage.setItem('cart', JSON.stringify(this.cartItems));
      console.log('Cart saved:', this.cartItems);
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  // Procéder au checkout
  proceedToCheckout(): void {
    this.router.navigate(['/home/validerCommande']);
  }


  getReduction(product: Produit): number {
      if (!product.prixPromo) return 0;
      return Math.round((1 - product.prixPromo / product.prix) * 100);
    }
}