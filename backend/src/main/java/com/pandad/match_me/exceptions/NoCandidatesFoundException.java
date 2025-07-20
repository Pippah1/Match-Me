package com.pandad.match_me.exceptions;

public class NoCandidatesFoundException extends RuntimeException {
    public NoCandidatesFoundException(String message) {
        super(message);
    }
}
