import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { PanierComponent } from './pages/panier/panier.component';
import { ValiderCommandeComponent } from './pages/valider-commande/valider-commande.component';
import { ParfumComponent } from './pages/parfum/parfum.component';
import { HomeComponent } from './pages/accueil/home.component';
import { LoginComponent } from './pages/login/login.component';
import { AuthGuard } from './core/guards/auth.guard';
import { ProduitComponent } from './pages/produit/produit.component';

export const routes: Routes = [
     { path: '', redirectTo: 'home/accueil', pathMatch: 'full' },
     { path: '***', redirectTo: 'home/accueil' },
     { path: 'login', component: LoginComponent },
     {
    path: 'home',
    component: HomeComponent,
    children: [
        { path: 'accueil', component: AccueilComponent },
        { path: 'produits', component: ProduitComponent },
        { path: 'panier', component: PanierComponent },
        { path: 'valider-commande', component: ValiderCommandeComponent },
    ]
  },

    {
    path: 'admin',
    //component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ADMIN'] },
    children: [
     /* {path: '',redirectTo: 'dashboard',pathMatch: 'full'},
      { path: 'dashboard', component: DashboardAdminComponent },
      { path: 'admin-produits', component: AdminProduitComponent },
      { path: 'admin-categories', component: AdminCategorieComponent },
      { path: 'admin-commandes', component: AdminCommandeComponent },
      { path: 'admin-clients', component: AdminClientComponent },
      { path: 'admin-paiements', component: AdminPaiementComponent },
      { path: 'admin-livraisons', component: AdminLivraisonComponent },
      { path: 'admin-promotions', component: AdminPromotionComponent },
      { path: 'admin-gammes', component: AdminGammeComponent },
      { path: 'admin-users', component: AdminUserComponent },*/
    ]
  },
  {
    path: '',
    redirectTo: 'admin',
    pathMatch: 'full'
  }
];
