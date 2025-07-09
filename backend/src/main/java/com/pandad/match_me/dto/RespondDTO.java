package com.pandad.match_me.dto;

import jakarta.validation.constraints.NotNull;

public class RespondDTO {
    @NotNull(message = "Request id is needed")
    private Long requestId;

    @NotNull(message = "Accept value is needed")
    private Boolean accept;

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public Boolean getAccept() {
        return accept;
    }

    public void setAccept(Boolean accept) {
        this.accept = accept;
    }
}