package org.medBiz.controller;

import org.medBiz.dto.LoginRequest;
import org.medBiz.dto.LoginResponse;
import org.medBiz.models.Customer;
import org.medBiz.services.AuthService;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.enterprise.context.RequestScoped;

@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@Path("/")
@RequestScoped
public class AuthResource {

    @Inject
    AuthService authService;

    @POST
    @Path("/login")
    public Response login(LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().trim().isEmpty()
                || request.getPassword() == null || request.getPassword().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new LoginResponse(null, null, "Email and password are required"))
                    .build();
        }

        String email = request.getEmail();
        String password = request.getPassword();

        var maybe = authService.authenticate(email, password);
        if (maybe.isEmpty()) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new LoginResponse(null, null, "Invalid credentials"))
                    .build();
        }
        Customer c = maybe.get();
        String token = authService.generateToken(c);
        LoginResponse resp = new LoginResponse(token, c.getCustId(), "Login successful");
        return Response.ok(resp).build();
    }
}
