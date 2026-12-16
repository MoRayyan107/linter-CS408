package core.exception;

import java.util.Set;
import lombok.Getter;

@Getter
public class UnknownRuleException extends RuntimeException {

  private final Set<String> unknownRules;

  public UnknownRuleException(Set<String> unknown) {
    super("Unknown rules: " + unknown);
    this.unknownRules = unknown;
  }
}
