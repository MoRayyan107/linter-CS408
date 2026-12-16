package core;

import com.github.javaparser.ast.CompilationUnit;
import core.rules.EmptyCatchRule;
import core.rules.Rule;
import core.rules.TransactionalSelfInvocationRule;
import lombok.extern.slf4j.Slf4j;

import java.util.ArrayList;
import java.util.List;

/***
 * LinterEngine, this class contains teh main logic for linter engine
 */
@Slf4j
public class LinterEngine {

  private final Parser parser;
  private final List<Rule> rules;

  // default constructor
  public LinterEngine() {
    this(new Parser(), List.of(new EmptyCatchRule(), new TransactionalSelfInvocationRule()));
  }

  // for testing
  public LinterEngine(Parser parser, List<Rule> rules) {
    this.parser = parser;
    this.rules = List.copyOf(rules);
  }

  /**
   * Analyzes the code and returns a list of violations found.
   *
   * @param input The Java source code as a string.
   * @return list of violations found. (a non-null object)
   * @throws core.exception.IllegalJavaSyntaxException if the source does not parse.
   */

  // TODO: Users can select which rule they can use so, there should be a way to mark which is
  //  selected and which is not and then pass through the selected rules (Fixes.md P3)
  public List<Violation> analyse(String input) {
    CompilationUnit ast = parser.parse(input).getResult().orElseThrow();
    List<Violation> violations = new ArrayList<>();

    for (Rule rule : rules) violations.addAll(rule.check(ast));
    return violations;
  }
}
