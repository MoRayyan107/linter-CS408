package core.rules;

import com.github.javaparser.Position;
import com.github.javaparser.ast.CompilationUnit;
import com.github.javaparser.ast.Node;
import core.Violation;
import enums.Severity;
import java.util.List;

public interface Rule {

  /** Unique rule ID, used to select rules and stamped on every {@link Violation}. */
  String ruleId();

  List<Violation> check(CompilationUnit ast);

  /** Builds a {@link Violation} for this rule located at {@code node}'s start position. */
  default Violation violationAt(Node node, String message, Severity severity, String suggestion) {
    // Violation rejects positions < 1; fall back to 1:1 for synthetic nodes with no position
    Position begin = node.getBegin().orElse(Position.HOME);
    return new Violation(ruleId(), message, severity, begin.line, begin.column, suggestion);
  }
}
