package org.medBiz.services;

import org.medBiz.models.Product;
import org.medBiz.repositories.ProductRepository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import java.util.List;

@ApplicationScoped
public class ProductService {

    @Inject
    ProductRepository productRepository;

    public List<Product> getProducts() {
        return productRepository.listAllProducts();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id);
    }
}

