package core;

import com.github.javaparser.ast.CompilationUnit;
import core.exception.UnknownRuleException;
import core.rules.EmptyCatchRule;
import core.rules.Rule;
import core.rules.TransactionalSelfInvocationRule;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/** LinterEngine parses the source once and runs the selected {@link Rule}s over the AST. */
public class LinterEngine {

  private final Parser parser;

  /** Rule registry keyed by {@link Rule#ruleId()} ()}, in registration order. */
  private final Map<String, Rule> rules = new LinkedHashMap<>();

  /** Default engine with the built-in rule set. */
  public LinterEngine() {
    this(new Parser(), List.of(new EmptyCatchRule(), new TransactionalSelfInvocationRule()));
  }

  /** Engine with an injected parser and rule set, e.g. for tests. */
  public LinterEngine(Parser parser, List<Rule> rules) {
    this.parser = parser;
    for (Rule rule : rules) {
      if (this.rules.putIfAbsent(rule.ruleId(), rule) != null) {
        throw new IllegalArgumentException("Duplicate rule id: " + rule.ruleId());
      }
    }
  }

  /** IDs of every registered rule. */
  public Set<String> ruleIds() {
    return Set.copyOf(rules.keySet());
  }

  /**
   * Runs every registered rule.
   *
   * @param input The Java source code as a string.
   * @return list of violations found. (a non-null object)
   * @throws core.exception.IllegalJavaSyntaxException if the source does not parse.
   */
  public List<Violation> analyse(String input) {
    return run(input, rules.values());
  }

  /**
   * Runs only the rules whose IDs are in {@code ruleIds}.
   *
   * @throws UnknownRuleException if any ID is not registered (checked before parsing).
   * @throws core.exception.IllegalJavaSyntaxException if the source does not parse.
   */
  public List<Violation> analyse(String input, Set<String> ruleIds) {
    Set<String> unknown = new TreeSet<>(ruleIds);
    unknown.removeAll(rules.keySet());
    if (!unknown.isEmpty()) throw new UnknownRuleException(unknown);

    return run(
        input, rules.values().stream().filter(rule -> ruleIds.contains(rule.ruleId())).toList());
  }

  private List<Violation> run(String input, Collection<Rule> selected) {
    // Parser.parse throws on failure, so the result is always present here
    CompilationUnit ast = parser.parse(input).getResult().orElseThrow();
    List<Violation> violations = new ArrayList<>();
    for (Rule rule : selected) violations.addAll(rule.check(ast));
    return violations;
  }
}
