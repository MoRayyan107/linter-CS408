package com.cs408.linter_web_backend;

import core.LinterEngine;
import core.Violation;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class codeAnalysis {
  private final LinterEngine linterEngine;

  public codeAnalysis(LinterEngine linterEngine) {
    this.linterEngine = linterEngine;
  }

  /** Runs {@code selectedRules}, or every rule when it is {@code null}. */
  public List<Violation> sendAnalysisRequest(String sourceCode, Set<String> selectedRules) {
    return selectedRules == null
        ? linterEngine.analyse(sourceCode)
        : linterEngine.analyse(sourceCode, selectedRules);
  }
}
