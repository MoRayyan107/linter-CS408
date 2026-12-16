package com.cs408.linter_web_backend;

import jakarta.validation.constraints.NotBlank;
import java.util.Set;

/**
 * Body of {@code POST /api/code-submission/submit}.
 *
 * @param selectedRules rule IDs to run; {@code null} (omitted) runs every rule
 */
public record CodeSubmissionRequest(
    @NotBlank(message = "Language must not be blank") String language,
    @NotBlank(message = "Source code must not be blank") String sourceCode,
    Set<String> selectedRules) {}
