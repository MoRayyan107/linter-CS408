package com.cs408.linter_web_backend;

import com.github.javaparser.Problem;
import core.exception.IllegalJavaSyntaxException;
import core.exception.UnknownRuleException;
import java.util.Map;
import java.util.TreeSet;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Translates core exceptions into RFC 9457 {@link ProblemDetail} responses. The superclass already
 * does this for Spring MVC's own exceptions (bad JSON, validation, wrong method, ...).
 */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

  @ExceptionHandler(IllegalJavaSyntaxException.class)
  ProblemDetail handleSyntax(IllegalJavaSyntaxException e) {
    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(
            HttpStatusCode.valueOf(422), "Source code is not valid Java.");
    problem.setProperty(
        "parseErrors", e.getProblems().stream().map(Problem::getVerboseMessage).toList());
    return problem;
  }

  @ExceptionHandler(UnknownRuleException.class)
  ProblemDetail handleUnknownRule(UnknownRuleException e) {
    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, e.getMessage());
    problem.setProperty("unknownRules", new TreeSet<>(e.getUnknownRules()));
    return problem;
  }

  /** Adds the failing fields, which the default validation response leaves out. */
  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {
    ex.getBody()
        .setProperty(
            "errors",
            ex.getFieldErrors().stream()
                .map(
                    f ->
                        Map.of(
                            "field",
                            f.getField(),
                            "message",
                            String.valueOf(f.getDefaultMessage())))
                .toList());
    return super.handleMethodArgumentNotValid(ex, headers, status, request);
  }
}
