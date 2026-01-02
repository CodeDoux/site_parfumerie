import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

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
  cartItems: CartItem[] = [];

  // Coupon
  couponCode = '';
  appliedCoupon = '';
  discountAmount = 0;

  // Shipping
  selectedShipping = 'free';
  shippingCost = 0;

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.loadCartItems();
  }

  // Charger les items du panier (simulation)
  loadCartItems(): void {
    // Simulation de données - À remplacer par un service réel
    this.cartItems = [
      {
        product: {
          id: 1,
          name: 'SPICEBOMB VIKTOR&ROLF',
          price: 340.00,
          oldPrice: 400.00,
          discount: 15,
          image: 'produit4.jpg',
          category: 'men',
          rating: true
        },
        quantity: 2
      },
      {
        product: {
          id: 2,
          name: 'Bright Crystal',
          price: 235.00,
          image: 'produit5.jpg',
          category: 'women',
          rating: true
        },
        quantity: 1
      },
      {
        product: {
          id: 5,
          name: 'Flowerbomb',
          price: 400.00,
          oldPrice: 500.00,
          discount: 20,
          image: 'produit6.jpg',
          category: 'women'
        },
        quantity: 1
      }
    ];
  }

  // Toggle mobile menu
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  // Obtenir le nombre total d'items
  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  // Obtenir le total d'un item
  getItemTotal(item: CartItem): number {
    return item.product.price * item.quantity;
  }

  // Obtenir le sous-total
  getSubtotal(): number {
    return this.cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  }

  // Obtenir la taxe (10%)
  getTax(): number {
    const subtotal = this.getSubtotal();
    const afterDiscount = subtotal - this.discountAmount;
    return afterDiscount * 0.10;
  }

  // Obtenir le total final
  getTotal(): number {
    const subtotal = this.getSubtotal();
    const tax = this.getTax();
    return subtotal - this.discountAmount + this.shippingCost + tax;
  }

  // Augmenter la quantité
  increaseQuantity(item: CartItem): void {
    if (item.quantity < 10) {
      item.quantity++;
      this.saveCart();
    }
  }

  // Diminuer la quantité
  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.saveCart();
    }
  }

  // Mettre à jour la quantité manuellement
  updateQuantity(item: CartItem): void {
    if (item.quantity < 1) {
      item.quantity = 1;
    } else if (item.quantity > 10) {
      item.quantity = 10;
    }
    this.saveCart();
  }

  // Supprimer un item
  removeItem(item: CartItem): void {
    const index = this.cartItems.indexOf(item);
    if (index > -1) {
      if (confirm(`Remove ${item.product.name} from cart?`)) {
        this.cartItems.splice(index, 1);
        this.saveCart();
      }
    }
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
      const subtotal = this.getSubtotal();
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
    if (this.cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    // Préparer les données de commande
    const orderData = {
      items: this.cartItems,
      subtotal: this.getSubtotal(),
      discount: this.discountAmount,
      coupon: this.appliedCoupon,
      shipping: this.shippingCost,
      shippingMethod: this.selectedShipping,
      tax: this.getTax(),
      total: this.getTotal()
    };

    console.log('Proceeding to checkout with:', orderData);
    
    // Rediriger vers la page de checkout
     this.router.navigate(['/valider-commande']);
    
    alert(`Proceeding to checkout\nTotal: $${this.getTotal().toFixed(2)}`);
  }
}