package com.sportify.shop.controller;

import com.sportify.shop.service.ChatbotService;
import com.sportify.shop.service.OllamaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    public record ChatRequest(
        @NotBlank(message = "Le message est vide")
        @Size(max = 300, message = "300 caract\u00e8res maximum")
        String message
    ) { }

    private static final Pattern QUESTION_START = Pattern.compile(
        "^(comment|pourquoi|quelle|quelles|quel|quels|qui|combien|ou|quand|c'est quoi|qu'est|explique|raconte|donne moi un conseil|peux tu)\\b.*"
    );
    private static final Pattern SHOP_WORDS = Pattern.compile(
        ".*(produit|prix|budget|tnd|dinar|stock|disponible|categorie|vendez|vendre|avez vous|vous avez|catalogue).*"
    );

    private final ChatbotService chatbot;
    private final OllamaService ollama;

    public ChatController(ChatbotService chatbot, OllamaService ollama) {
        this.chatbot = chatbot;
        this.ollama = ollama;
    }

    @PostMapping
    public ChatbotService.Reply chat(@Valid @RequestBody ChatRequest request) {
        String message = request.message();
        ChatbotService.Reply rules = chatbot.answer(message);

        if (!ollama.enabled() || !needsAi(message, rules)) {
            return rules;
        }
        return ollama.answer(message).orElse(rules);
    }

    private boolean needsAi(String message, ChatbotService.Reply rules) {
        String text = rules.reply();
        int words = message.trim().split("\\s+").length;

        boolean noResult = rules.products().isEmpty() && (
            text.startsWith("Je n'ai pas bien compris")
            || (text.startsWith("Je n'ai trouv") && text.contains("aucun produit"))
        );
        if (noResult) {
            return words >= 2 && message.matches("(?s).*\\p{L}{3,}.*");
        }

        boolean productSearch = text.startsWith("J'ai trouv");
        if (!productSearch) return false;

        if (isGeneralQuestion(message)) return true;
        return !rules.products().isEmpty() && words >= 6 && !message.matches(".*\\d.*");
    }

    private boolean isGeneralQuestion(String message) {
        String n = Normalizer.normalize(message, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
            .toLowerCase(Locale.ROOT).replace('\u2019', '\'').replace('-', ' ').trim();
        return QUESTION_START.matcher(n).matches() && !SHOP_WORDS.matcher(n).matches();
    }
}