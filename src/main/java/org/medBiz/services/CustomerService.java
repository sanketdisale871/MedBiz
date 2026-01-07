package org.medBiz.services;

import org.medBiz.models.Customer;
import org.medBiz.repositories.CustomerRepository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.mindrot.jbcrypt.BCrypt;

@ApplicationScoped
public class CustomerService {

    @Inject
    CustomerRepository customerRepository;

    @Transactional
    public Customer registerCustomer(Customer customer) {
        // Hash the password before persisting
        if (customer.getCustPassword() != null && !customer.getCustPassword().isEmpty()) {
            String hashed = BCrypt.hashpw(customer.getCustPassword(), BCrypt.gensalt(12));
            customer.setCustPassword(hashed);
        }
        customerRepository.persist(customer);
        return customer;
    }

    public Customer findByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    @Transactional
    public Customer updateCustomer(Long id, Customer updates) {
        Customer existing = customerRepository.find("custId", id).firstResult();
        if (existing == null) return null;

        // If email is being changed, ensure uniqueness
        if (updates.getCustEmail() != null && !updates.getCustEmail().equals(existing.getCustEmail())) {
            Customer byEmail = customerRepository.findByEmail(updates.getCustEmail());
            if (byEmail != null && !byEmail.getCustId().equals(id)) {
                throw new IllegalArgumentException("Email already in use");
            }
            existing.setCustEmail(updates.getCustEmail());
        }

        // Update fields if provided
        if (updates.getCustName() != null) existing.setCustName(updates.getCustName());
        if (updates.getCustCompanyName() != null) existing.setCustCompanyName(updates.getCustCompanyName());
        if (updates.getCustAddress() != null) existing.setCustAddress(updates.getCustAddress());
        if (updates.getCustCity() != null) existing.setCustCity(updates.getCustCity());
        if (updates.getCustState() != null) existing.setCustState(updates.getCustState());
        if (updates.getCustZip() != null) existing.setCustZip(updates.getCustZip());

        // If password present, hash and set
        if (updates.getCustPassword() != null && !updates.getCustPassword().isEmpty()) {
            String hashed = BCrypt.hashpw(updates.getCustPassword(), BCrypt.gensalt(12));
            existing.setCustPassword(hashed);
        }

        // Panache will handle merging/persisting the managed entity
        return existing;
    }

    public Customer findById(Long id) {
        return customerRepository.findById(id);
    }
}
