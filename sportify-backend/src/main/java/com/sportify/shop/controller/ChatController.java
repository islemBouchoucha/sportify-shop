package com.sportify.shop.controller;

import com.sportify.shop.service.ChatbotService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    public record ChatRequest(
        @NotBlank(message = "Le message est vide")
        @Size(max = 300, message = "300 caract\u00e8res maximum")
        String message
    ) { }

    private final ChatbotService chatbot;

    public ChatController(ChatbotService chatbot) {
        this.chatbot = chatbot;
    }

    @PostMapping
    public ChatbotService.Reply chat(@Valid @RequestBody ChatRequest request) {
        return chatbot.answer(request.message());
    }
}