import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  categories = [
    { name: 'Fitness', icon: '🏋️' },
    { name: 'Running', icon: '🏃' },
    { name: 'Football', icon: '⚽' },
    { name: 'Natation', icon: '🏊' },
    { name: 'Boxe', icon: '🥊' }
  ];

  perks = [
    { icon: '🚚', title: 'Livraison rapide', text: 'Partout en Tunisie' },
    { icon: '🔒', title: 'Paiement sécurisé', text: 'Tes données protégées' },
    { icon: '↩️', title: 'Retours faciles', text: 'Satisfait ou remboursé' },
    { icon: '💬', title: 'Assistant 24/7', text: 'Un conseil ? Demande-lui' }
  ];

  featured = [
    { id: 1, name: 'Gants de boxe Pro', price: 89.9, category: 'Boxe' },
    { id: 2, name: 'Haltères 10kg (paire)', price: 59, category: 'Fitness' },
    { id: 3, name: 'Ballon de football T5', price: 35, category: 'Football' },
    { id: 4, name: 'Bouteille sport 1L', price: 12.5, category: 'Running' }
  ];
}
