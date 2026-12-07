package com.sportify.shop.config;

import com.sportify.shop.entity.Category;
import com.sportify.shop.entity.Product;
import com.sportify.shop.repository.CategoryRepository;
import com.sportify.shop.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner seed(CategoryRepository categories, ProductRepository products) {
        return args -> {
            if (categories.count() == 0) {
                for (String n : List.of("Boxe", "Fitness", "Football", "Running", "Natation")) {
                    categories.save(new Category(n));
                }
            }
            if (products.count() == 0) {
                products.save(new Product("Gants de boxe Pro", "Gants 12oz", new BigDecimal("89.90"), 25, "Boxe"));
                products.save(new Product("Halt\u00e8res 10kg", "La paire", new BigDecimal("59.00"), 40, "Fitness"));
                products.save(new Product("Ballon de football T5", "Ballon", new BigDecimal("35.00"), 60, "Football"));
                products.save(new Product("Bouteille sport 1L", "Sans BPA", new BigDecimal("12.50"), 100, "Running"));
                products.save(new Product("Tapis de yoga", "Tapis 6mm", new BigDecimal("29.00"), 50, "Fitness"));
                products.save(new Product("Lunettes de natation", "Anti-bu\u00e9e", new BigDecimal("18.00"), 0, "Natation"));
                products.save(new Product("Chaussures de running", "Semelle amortissante", new BigDecimal("129.00"), 15, "Running"));
                products.save(new Product("Sac de frappe", "Sac 90cm", new BigDecimal("149.00"), 8, "Boxe"));
            }
        };
    }
}