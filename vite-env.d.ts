
/**
 * Environment type definitions.
 */

declare global {
  namespace NodeJS {
    interface Process {
      /**
       * Returns the current working directory of the process.
       */
      cwd(): string;
    }
    interface ProcessEnv {
      /**
       * The Google GenAI API Key used for the application.
       * Injected at runtime into the environment.
       */
      readonly API_KEY: string;
    }
  }
}

// Ensure the file is treated as a module.
export {};
