package com.sportify.shop.repository;

import com.sportify.shop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findAllByCategoryIgnoreCase(String category);
    boolean existsByCategoryIgnoreCase(String category);
}