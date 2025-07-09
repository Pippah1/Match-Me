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

    @ExceptionHandler(NoCandidatesFoundException.class)
    public ResponseEntity<String> handleNoCandidatesFound(NoCandidatesFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }

    @ExceptionHandler(NoBioFoundException.class)
    public ResponseEntity<String> handleNoBioFound(NoBioFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }

    @ExceptionHandler(NoUserFoundException.class)
    public ResponseEntity<String> handleNoUserFound(NoUserFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }

    @ExceptionHandler(NoPreferencesFoundException.class)
    public ResponseEntity<String> handleNoPreferencesFound(NoPreferencesFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }
}