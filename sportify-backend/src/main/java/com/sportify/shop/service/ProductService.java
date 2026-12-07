package com.sportify.shop.service;

import com.sportify.shop.entity.Product;
import com.sportify.shop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAll() {
        return repository.findAll();
    }

    public Optional<Product> getById(Long id) {
        return repository.findById(id);
    }

    public Product create(Product product) {
        product.setId(null);
        return repository.save(product);
    }

    public Optional<Product> update(Long id, Product data) {
        return repository.findById(id).map(product -> {
            product.setName(data.getName());
            product.setDescription(data.getDescription());
            product.setPrice(data.getPrice());
            product.setStock(data.getStock());
            product.setCategory(data.getCategory());
            return repository.save(product);
        });
    }

    public boolean delete(Long id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }

    public void renameCategory(String oldName, String newName) {
        List<Product> products = repository.findAllByCategoryIgnoreCase(oldName);
        for (Product product : products) {
            product.setCategory(newName);
        }
        repository.saveAll(products);
    }
}