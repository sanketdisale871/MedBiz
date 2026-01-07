package org.medBiz.services;

import org.medBiz.models.Customer;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.mindrot.jbcrypt.BCrypt;

import java.util.Optional;

@ApplicationScoped
public class AuthService {

    @Inject
    CustomerService customerService;

    /**
     * Authenticate a customer given email and plain password.
     * Returns Optional<Customer> for success, or Optional.empty() for failure.
     */
    public Optional<Customer> authenticate(String email, String plainPassword) {
        if (email == null || plainPassword == null) {
            return Optional.empty();
        }
        Customer customer = customerService.findByEmail(email.trim());
        if (customer == null) {
            return Optional.empty();
        }
        String hashed = customer.getCustPassword();
        if (hashed == null || hashed.isEmpty()) {
            return Optional.empty();
        }
        boolean ok = false;
        try {
            ok = BCrypt.checkpw(plainPassword, hashed);
        } catch (Exception e) {
            // in case stored hash format isn't BCrypt, treat as failed
            ok = false;
        }
        return ok ? Optional.of(customer) : Optional.empty();
    }

    /**
     * Placeholder token generator. Replace with JWT in follow-up.
     */
    public String generateToken(Customer customer) {
        if (customer == null) return null;
        // simple placeholder token (not secure)
        return "token-" + customer.getCustId() + "-" + System.currentTimeMillis();
    }
}
