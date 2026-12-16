package core;

import enums.Severity;

/**
 * An issue the linter found in the code. Line and column are 1-based.
 *
 * @author: Rayyan
 * @version: 0.2
 */
public record Violation(
    String ruleId, String message, Severity severity, int line, int column, String suggestion) {

  public Violation {
    if (line < 1) {
      throw new IllegalArgumentException("line must be at least 1");
    }
    if (column < 1) {
      throw new IllegalArgumentException("column must be at least 1");
    }
  }
}
