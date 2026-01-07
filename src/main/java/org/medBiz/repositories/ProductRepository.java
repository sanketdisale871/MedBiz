package org.medBiz.repositories;

import java.util.List;

import jakarta.enterprise.context.ApplicationScoped;
import io.quarkus.hibernate.orm.panache.PanacheRepository;

import org.medBiz.models.Product;

@ApplicationScoped
public class ProductRepository implements PanacheRepository<Product> {
    public List<Product> listAllProducts() {
        return listAll();
    }
}





