package com.sportify.shop.service;

import com.sportify.shop.entity.Category;
import com.sportify.shop.entity.Product;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class ChatbotService {

    public record ProductCard(Long id, String name, String category, BigDecimal price, Integer stock) { }

    public record Reply(String reply, List<ProductCard> products, List<String> suggestions) { }

    private record Scored(Product product, int score) { }

    private static final Set<String> GREETINGS = Set.of(
        "bonjour", "salut", "bonsoir", "hello", "hi", "coucou", "salam", "ahla", "slt", "cc"
    );

    private static final Set<String> STOPWORDS = Set.of(
        "je", "cherche", "chercher", "des", "pour", "les", "le", "la", "un", "une", "de", "du", "et", "ou",
        "que", "qui", "quoi", "avec", "sans", "pas", "cher", "chers", "chere", "moins", "plus", "mes", "mon",
        "ma", "tu", "vous", "avez", "quel", "quels", "quelle", "quelles", "est", "sont", "au", "aux", "en",
        "sur", "dans", "il", "svp", "stp", "veux", "voudrais", "besoin", "produit", "produits", "article",
        "articles", "montre", "moi", "donne", "propose", "conseille", "quelque", "chose", "truc", "prix",
        "tnd", "dt", "dinar", "dinars", "budget", "max", "maximum", "jusqua", "sous", "bon", "marche",
        "economique", "premium", "gamme", "haut", "voir", "ai", "as", "nous", "elle", "ce", "cet", "cette",
        "ces", "par", "comme", "tres", "bien", "disponible", "disponibles", "stock", "acheter", "achat", "sport", "sports", "faire", "offrir", "peux", "peut", "pouvoir", "pratiquer", "avoir"
    );

    private static final Pattern MAX_PRICE_1 =
        Pattern.compile("(?:moins de|max(?:imum)?|jusqu.{0,2}a|budget|sous|<)\\s*(\\d{1,6})");
    private static final Pattern MAX_PRICE_2 =
        Pattern.compile("(\\d{1,6})\\s*(?:tnd|dt|dinars?)");

    private final ProductService productService;
    private final CategoryService categoryService;

    public ChatbotService(ProductService productService, CategoryService categoryService) {
        this.productService = productService;
        this.categoryService = categoryService;
    }

    public Reply answer(String message) {
        String q = normalize(message);
        List<String> rawTokens = Arrays.stream(q.split("[^a-z0-9]+"))
            .filter(t -> !t.isEmpty())
            .toList();

        if (rawTokens.isEmpty()) {
            return simple("\u00c9cris-moi ta question, par exemple : \u00ab des gants de boxe \u00bb.");
        }

        if (GREETINGS.containsAll(rawTokens)) {
            return simple(
                "Bonjour ! Je suis l'assistant de Sportify Shop. Je peux t'aider \u00e0 trouver un produit, "
                + "te parler du paiement, de la livraison ou de tes commandes."
            );
        }

        if (has(q, "merci")) {
            return simple("Avec plaisir ! N'h\u00e9site pas si tu as une autre question.");
        }

        if (has(q, "comment commander", "passer commande", "passer une commande", "comment acheter")) {
            return simple(
                "C'est simple : ajoute tes produits au panier, ouvre le panier puis clique sur "
                + "\u00ab Passer la commande \u00bb. Tu remplis ton adresse de livraison et tu confirmes."
            );
        }

        if (has(q, "suivi", "ma commande", "mes commandes", "statut", "annuler", "ou est ma")) {
            return simple(
                "Tu peux suivre tes commandes dans la page \u00ab Mes commandes \u00bb (il faut \u00eatre connect\u00e9). "
                + "Chaque commande passe par trois \u00e9tats : En attente, Exp\u00e9di\u00e9e, puis Livr\u00e9e."
            );
        }

        if (has(q, "paiement", "payer", "paye", "carte", "espece", "cash")) {
            return simple(
                "Le paiement se fait \u00e0 la livraison, en esp\u00e8ces. Tu ne paies rien en ligne."
            );
        }

        if (has(q, "livraison", "livrer", "livre", "delai", "expedition", "expedier")) {
            return simple(
                "Nous livrons \u00e0 l'adresse indiqu\u00e9e lors de la commande, avec paiement \u00e0 la livraison. "
                + "Pour les d\u00e9lais pr\u00e9cis, utilise la page Contact."
            );
        }

        if (has(q, "compte", "inscri", "connexion", "connecter", "mot de passe", "profil")) {
            return simple(
                "Pour cr\u00e9er un compte, clique sur \u00ab Connexion \u00bb puis \u00ab Cr\u00e9er un compte \u00bb. "
                + "Une fois connect\u00e9, tu peux modifier ton profil et ton mot de passe, et voir tes commandes."
            );
        }

        if (has(q, "contact", "telephone", "joindre", "appeler", "whatsapp")) {
            return simple(
                "Tu peux nous \u00e9crire depuis la page Contact du site. Nous te r\u00e9pondrons d\u00e8s que possible."
            );
        }

        List<Category> categories = categoryService.getAll();
        List<String> categoryNames = categories.stream().map(Category::getName).toList();

        if (has(q, "categorie", "rayon", "que vendez", "catalogue", "qu est ce que vous", "que proposez")) {
            if (categoryNames.isEmpty()) {
                return simple("Le catalogue est vide pour le moment.");
            }
            return new Reply(
                "Nos cat\u00e9gories : " + String.join(", ", categoryNames) + ". Laquelle t'int\u00e9resse ?",
                List.of(),
                categoryNames.stream().limit(4).map(n -> "Produits " + n).toList()
            );
        }

        return searchProducts(q, categoryNames);
    }

    private Reply searchProducts(String q, List<String> categoryNames) {
        BigDecimal maxPrice = extractMaxPrice(q);
        boolean cheap = has(q, "pas cher", "pas chers", "bon marche", "economique", "moins cher", "petit prix");
        boolean expensive = has(q, "plus cher", "haut de gamme", "premium", "meilleur");

        List<String> tokens = Arrays.stream(q.split("[^a-z0-9]+"))
            .filter(t -> t.length() >= 3)
            .filter(t -> !t.matches("\\d+"))
            .filter(t -> !STOPWORDS.contains(t))
            .map(t -> t.length() > 3 && t.endsWith("s") ? t.substring(0, t.length() - 1) : t)
            .distinct()
            .toList();

        if (tokens.isEmpty() && maxPrice == null && !cheap && !expensive) {
            return unknown(categoryNames);
        }

        List<Scored> scored = new ArrayList<>();
        for (Product p : productService.getAll()) {
            int score = 0;
            String name = normalize(p.getName());
            String category = normalize(p.getCategory());
            String description = normalize(p.getDescription());
            for (String t : tokens) {
                if (name.contains(t)) score += 3;
                if (category.contains(t)) score += 2;
                if (description.contains(t)) score += 1;
            }
            if (tokens.isEmpty() || score > 0) {
                scored.add(new Scored(p, score));
            }
        }

        if (maxPrice != null) {
            scored.removeIf(s -> s.product().getPrice().compareTo(maxPrice) > 0);
        }

        if (scored.isEmpty()) {
            String what = tokens.isEmpty() ? "ces crit\u00e8res" : "\u00ab " + String.join(" ", tokens) + " \u00bb";
            return new Reply(
                "Je n'ai trouv\u00e9 aucun produit pour " + what + ". Essaie un autre mot ou choisis une cat\u00e9gorie.",
                List.of(),
                categoryNames.stream().limit(4).map(n -> "Produits " + n).toList()
            );
        }

        Comparator<Scored> order = Comparator
            .comparingInt((Scored s) -> -s.score())
            .thenComparingInt(s -> s.product().getStock() > 0 ? 0 : 1);
        if (expensive && !cheap) {
            order = order.thenComparing((Scored s) -> s.product().getPrice(), Comparator.reverseOrder());
        } else {
            order = order.thenComparing((Scored s) -> s.product().getPrice());
        }
        scored.sort(order);

        List<ProductCard> cards = scored.stream()
            .limit(4)
            .map(s -> new ProductCard(
                s.product().getId(),
                s.product().getName(),
                s.product().getCategory(),
                s.product().getPrice(),
                s.product().getStock()
            ))
            .toList();

        StringBuilder text = new StringBuilder();
        text.append(scored.size() == 1 ? "J'ai trouv\u00e9 1 produit" : "J'ai trouv\u00e9 " + scored.size() + " produits");
        if (maxPrice != null) text.append(" \u00e0 ").append(maxPrice).append(" TND maximum");
        if (cheap) text.append(", du moins cher au plus cher");
        else if (expensive) text.append(", du plus cher au moins cher");
        text.append(scored.size() > cards.size() ? " (je te montre les " + cards.size() + " premiers) :" : " :");

        return new Reply(text.toString(), cards, List.of("Quelles cat\u00e9gories avez-vous ?", "Comment payer ?"));
    }

    private BigDecimal extractMaxPrice(String q) {
        Matcher m = MAX_PRICE_1.matcher(q);
        if (m.find()) return new BigDecimal(m.group(1));
        m = MAX_PRICE_2.matcher(q);
        if (m.find()) return new BigDecimal(m.group(1));
        return null;
    }

    private Reply unknown(List<String> categoryNames) {
        List<String> suggestions = new ArrayList<>();
        suggestions.add("Quelles cat\u00e9gories avez-vous ?");
        suggestions.add("Produits pas chers");
        suggestions.add("Comment payer ?");
        suggestions.add("Livraison");
        return new Reply(
            "Je n'ai pas bien compris. Dis-moi quel produit tu cherches (par exemple \u00ab gants de boxe \u00bb), "
            + "ou pose-moi une question sur le paiement, la livraison ou tes commandes.",
            List.of(),
            suggestions
        );
    }

    private Reply simple(String text) {
        return new Reply(
            text,
            List.of(),
            List.of("Quelles cat\u00e9gories avez-vous ?", "Produits pas chers", "Comment payer ?", "Livraison")
        );
    }

    private boolean has(String q, String... words) {
        for (String w : words) {
            if (q.contains(w)) return true;
        }
        return false;
    }

    private String normalize(String s) {
        if (s == null) return "";
        String n = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return n.toLowerCase(Locale.ROOT).replace('\u2019', '\'').trim();
    }
}