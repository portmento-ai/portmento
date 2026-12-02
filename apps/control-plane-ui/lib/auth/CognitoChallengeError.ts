class CognitoChallengeError extends Error {
  constructor(public challengeName: string, public session: string | null, public email: string) {
    super("Cognito Challenge Detected");
    this.name = "CognitoChallengeError";
  }
}

export { CognitoChallengeError };