package com.pandad.match_me.advice;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.pandad.match_me.exceptions.NoBioFoundException;
import com.pandad.match_me.exceptions.NoCandidatesFoundException;
import com.pandad.match_me.exceptions.NoPreferencesFoundException;
import com.pandad.match_me.exceptions.NoUserFoundException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler({
        NoCandidatesFoundException.class,
        NoBioFoundException.class,
        NoUserFoundException.class,
        NoPreferencesFoundException.class
    })
    public ResponseEntity<String> handleNotFoundExceptions(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }
}
