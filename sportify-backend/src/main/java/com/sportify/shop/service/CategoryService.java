package com.sportify.shop.service;

import com.sportify.shop.entity.Category;
import com.sportify.shop.repository.CategoryRepository;
import com.sportify.shop.repository.ProductRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class CategoryService {

    private final CategoryRepository repository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    public CategoryService(
        CategoryRepository repository,
        ProductRepository productRepository,
        ProductService productService
    ) {
        this.repository = repository;
        this.productRepository = productRepository;
        this.productService = productService;
    }

    public List<Category> getAll() {
        return repository.findAll();
    }

    public Category create(Category category) {
        if (repository.existsByNameIgnoreCase(category.getName())) {
            throw new IllegalArgumentException("Cette cat\u00e9gorie existe d\u00e9j\u00e0.");
        }
        category.setId(null);
        return repository.save(category);
    }

    public Optional<Category> update(Long id, Category data) {
        return repository.findById(id).map(category -> {
            String oldName = category.getName();
            String newName = data.getName();
            if (!oldName.equalsIgnoreCase(newName)) {
                if (repository.existsByNameIgnoreCase(newName)) {
                    throw new IllegalArgumentException("Cette cat\u00e9gorie existe d\u00e9j\u00e0.");
                }
                productService.renameCategory(oldName, newName);
            }
            category.setName(newName);
            return repository.save(category);
        });
    }

    public boolean delete(Long id) {
        Optional<Category> result = repository.findById(id);
        if (result.isEmpty()) return false;
        if (productRepository.existsByCategoryIgnoreCase(result.get().getName())) {
            return false;
        }
        repository.delete(result.get());
        return true;
    }
}