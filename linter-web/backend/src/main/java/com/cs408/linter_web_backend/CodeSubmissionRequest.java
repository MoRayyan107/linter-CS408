package com.cs408.linter_web_backend;

import jakarta.validation.constraints.NotBlank;

public class CodeSubmissionRequest {

  public CodeSubmissionRequest(String language, String sourceCode) {
    this.language = language;
    this.sourceCode = sourceCode;
  }

  @NotBlank(message = "Language must not be blank")
  private String language;

  @NotBlank(message = "Source code must not be blank")
  private String sourceCode;

  // @NotBlank(message = "Selected rules must not be blank")
  // private List<Rules> selectedRules; // this is in future when uses will select the rules they
  // want to apply

  public String getSourceCode() {
    return this.sourceCode;
  }

  public String getLanguage() {
    return this.language;
  }

  //  public List<Rules> getSelectedRules() { return this.selectedRules;}
}
