import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  categories = [
    { name: 'Fitness', icon: 'dumbbell', text: 'Haltères, tapis, bandes' },
    { name: 'Running', icon: 'running', text: 'Endurance et accessoires' },
    { name: 'Football', icon: 'football', text: 'Ballons et équipement' },
    { name: 'Natation', icon: 'swim', text: 'Lunettes, bonnets, maillots' },
    { name: 'Boxe', icon: 'boxing', text: 'Gants, sacs, protections' }
  ];

  marquee = ['Fitness', 'Running', 'Football', 'Natation', 'Boxe', 'Musculation', 'Endurance', 'Performance'];

  promos = [
    { category: 'Boxe', icon: 'boxing', title: 'Frappe plus fort', text: 'Gants, protections et accessoires pour progresser en sécurité.' },
    { category: 'Running', icon: 'running', title: 'Va plus loin', text: 'Tout pour tes sorties : hydratation, confort et endurance.' }
  ];

  perks = [
    { icon: 'truck', title: 'Livraison rapide', text: 'Partout en Tunisie' },
    { icon: 'shield', title: 'Paiement sécurisé', text: 'Tes données protégées' },
    { icon: 'refresh', title: 'Retours faciles', text: 'Satisfait ou remboursé' },
    { icon: 'chat', title: 'Assistant 24/7', text: 'Un conseil ? Demande-lui' }
  ];

  reasons = [
    { n: '01', title: 'Du matériel qui tient', text: 'Une sélection d\'accessoires choisis pour résister à l\'entraînement intensif.' },
    { n: '02', title: 'Des prix clairs', text: 'Tous les prix sont affichés en TND, sans surprise au moment de payer.' },
    { n: '03', title: 'Un conseil sur mesure', text: 'Notre assistant t\'aide à trouver le bon produit pour ton sport.' }
  ];

  featured = [
    { id: 1, name: 'Gants de boxe Pro', price: 89.9, category: 'Boxe' },
    { id: 2, name: 'Haltères 10kg (paire)', price: 59, category: 'Fitness' },
    { id: 3, name: 'Ballon de football T5', price: 35, category: 'Football' },
    { id: 4, name: 'Bouteille sport 1L', price: 12.5, category: 'Running' }
  ];
}
