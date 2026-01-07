package org.medBiz.dto;

public class LoginResponse {
    private String token;
    private Long customerId;
    private String message;

//    public LoginResponse() {}
//
    public LoginResponse(String token, Long customerId, String message) {
        this.token = token;
        this.customerId = customerId;
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

