package com.pandad.match_me.dto;

import jakarta.validation.constraints.NotNull;

public class RespondDTO {
    @NotNull(message = "Requester id is needed")
    private Long requesterId;

    @NotNull(message = "Accept value is needed")
    private Boolean accept;

    public RespondDTO() {}

    public Long getRequesterId() {
        return requesterId;
    }

    public void setRequesterId(Long requestId) {
        this.requesterId = requestId;
    }

    public Boolean getAccept() {
        return accept;
    }

    public void setAccept(Boolean accept) {
        this.accept = accept;
    }
}
