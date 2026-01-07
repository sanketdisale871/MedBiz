package org.medBiz.controller;

import org.medBiz.models.Customer;
import org.medBiz.services.CustomerService;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.OPTIONS;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/customers")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class CustomerResource {

    @Inject
    CustomerService customerService;

    @POST
    @Path("/register")
    public Response register(Customer request) {
        // Expecting: custName, custCompanyName, custAddress, custEmail, custPassword in JSON body
        Customer saved = customerService.registerCustomer(request);
        return Response.status(Response.Status.CREATED).entity(saved).build();
    }

    @OPTIONS
    @Path("/register")
    public Response options() {
        return Response.ok().build();
    }
}

