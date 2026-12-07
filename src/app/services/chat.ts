import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface ChatProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface ChatMessage {
  from: 'user' | 'bot';
  text: string;
  products?: ChatProduct[];
}

interface ChatReply {
  reply: string;
  products: ChatProduct[];
  suggestions: string[];
}

const DEFAULT_SUGGESTIONS = [
  'Quelles cat\u00e9gories avez-vous ?',
  'Produits pas chers',
  'Comment payer ?',
  'Livraison'
];

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8085/api/chat';

  messages = signal<ChatMessage[]>([
    {
      from: 'bot',
      text: "Bonjour ! Je suis l'assistant de Sportify Shop. Dis-moi quel produit tu cherches, ou pose-moi une question sur le paiement ou la livraison."
    }
  ]);
  suggestions = signal<string[]>(DEFAULT_SUGGESTIONS);
  loading = signal(false);

  async send(text: string) {
    const message = text.trim();
    if (!message || this.loading()) return;

    this.messages.update(list => [...list, { from: 'user', text: message }]);
    this.suggestions.set([]);
    this.loading.set(true);

    try {
      const reply = await firstValueFrom(this.http.post<ChatReply>(this.url, { message }));
      this.messages.update(list => [
        ...list,
        { from: 'bot', text: reply.reply, products: reply.products ?? [] }
      ]);
      this.suggestions.set(reply.suggestions ?? []);
    } catch {
      this.messages.update(list => [
        ...list,
        { from: 'bot', text: "Oups, je n'arrive pas \u00e0 joindre le serveur. R\u00e9essaie dans un instant." }
      ]);
      this.suggestions.set(DEFAULT_SUGGESTIONS);
    } finally {
      this.loading.set(false);
    }
  }
}