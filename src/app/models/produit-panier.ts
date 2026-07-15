import { Produit } from "./produit";
export type TypePanier = 'PRODUIT' | 'GAMME';


export class ProduitPanier {
    produit!: Produit;
  quantite!: number;
    type?:     TypePanier;

}
