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
}
