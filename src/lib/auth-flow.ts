export function postSignupDestination(hasSession: boolean) {
  return hasSession ? '/app' : null;
}
