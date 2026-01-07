package org.medBiz.controller;

import org.medBiz.models.Customer;
import org.medBiz.services.CustomerService;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.OPTIONS;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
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

    @PUT
    @Path("/{id}")
    public Response update(@PathParam("id") Long id, Customer request) {
        try {
            Customer updated = customerService.updateCustomer(id, request);
            if (updated == null) {
                return Response.status(Response.Status.NOT_FOUND)
                          .entity("{\"message\":\"Customer not found\"}")
                          .build();
            }
            return Response.ok(updated).build();
        } catch (IllegalArgumentException ex) {
            return Response.status(Response.Status.BAD_REQUEST)
                      .entity("{\"message\":\"" + ex.getMessage() + "\"}")
                      .build();
        }
    }

    @GET
    @Path("/{id}")
    public Response getCustomer(@PathParam("id") Long id) {
        Customer c = customerService.findById(id);
        if (c == null) return Response.status(Response.Status.NOT_FOUND).entity("{\"message\":\"Customer not found\"}").build();
        return Response.ok(c).build();
    }

    // Support the alternate update path used by the frontend: /customers/update/{id}
    @PUT
    @Path("/update/{id}")
    public Response updateViaUpdatePath(@PathParam("id") Long id, Customer request) {
        return this.update(id, request);
    }

    @OPTIONS
    @Path("/update/{id}")
    public Response optionsUpdatePath() {
        return Response.ok().build();
    }

    @OPTIONS
    @Path("/{id}")
    public Response optionsUpdate() {
        return Response.ok().build();
    }
}
