import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatService } from '../../services/chat';

@Component({
  selector: 'app-chatbot',
  imports: [RouterLink],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.scss'
})
export class Chatbot {
  chat = inject(ChatService);
  open = signal(false);

  private list = viewChild<ElementRef<HTMLElement>>('list');

  constructor() {
    effect(() => {
      this.chat.messages();
      this.chat.loading();
      this.open();
      setTimeout(() => {
        const el = this.list()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
  }

  toggle() {
    this.open.update(v => !v);
  }

  send(input: HTMLInputElement) {
    const text = input.value;
    input.value = '';
    this.chat.send(text);
    input.focus();
  }

  ask(text: string) {
    this.chat.send(text);
  }
}