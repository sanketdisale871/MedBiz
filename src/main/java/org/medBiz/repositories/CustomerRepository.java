package org.medBiz.repositories;

import org.medBiz.models.Customer;

import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class CustomerRepository implements PanacheRepository<Customer> {

    // Find a customer by email (custEmail column)
    public Customer findByEmail(String email) {
        return find("custEmail", email).firstResult();
    }

}
