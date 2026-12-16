package com.cs408.linter_web_backend;

import core.LinterEngine;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class LinterWebBackendApplication {

  public static void main(String[] args) {
    SpringApplication.run(LinterWebBackendApplication.class, args);
  }

  @Bean
  LinterEngine linterEngine() {
    return new LinterEngine();
  }
}
