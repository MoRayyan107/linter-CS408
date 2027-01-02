

export const DEFAULT_CODE = `public class Test {
  
  public static void main(String[] args) {
    System.out.println("Hello, World!");
  }
  
}`;

export const SAMPLE_CODES = {
    'empty-catch':
        `public class Test {
      
  public void test() {
    try {
      // some code that may throw an exception
    } catch (Exception e) {
      // empty catch block
    }
  }
}`,

    'tx-self': `import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

@Service  
public class Test {
  
  public void methodA() {
    methodB(); // self-invocation, won't trigger transaction
  }
   
  @Transactional
  public void methodB() {
    // some transactional code
  }
}`

}

export const SEVERITY_COLORS = {
    ERROR: 'border-l-error',
    WARNING: 'border-l-warning',
    INFO: 'border-l-blue-500'
}

export const RULES = [
    {id: 'CATCH_CLAUSE_EMPTY_BODY', label: 'Empty catch clause'},
    {id: 'TRANSACTIONAL_SELF_INVOCATION', label: 'Transactional self-invocation'},
]
