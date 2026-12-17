import { Either } from "purify-ts";
import type { Matcher, MatcherResult, MatcherState } from "vitest";

function toBeLeftStrict(
  context: MatcherState,
  received: Either<unknown, unknown>,
  expected?: unknown,
): MatcherResult {
  if (!received.isLeft()) {
    return {
      pass: false,
      message: () =>
        `expected a Left but received Right(${String(received.extract())})`,
    };
  }

  if (expected !== undefined) {
    const actual = received.extract();
    const pass = context.equals(actual, expected);
    return {
      pass,
      actual,
      expected,
      message: () =>
        pass
          ? `expected Left(${String(actual)}) not to equal Left(${String(expected)})`
          : `expected Left(${String(actual)}) to equal Left(${String(expected)})`,
    };
  }

  return {
    pass: true,
    message: () => `expected not to be a Left`,
  };
}

export const toBeLeft: Matcher = function (
  this: MatcherState,
  received: unknown, // must be unknown here
  expected?: unknown,
): MatcherResult {
  if (!Either.isEither(received)) {
    return {
      pass: false,
      message: () => `expected an Either but received ${String(received)}`,
    };
  }
  return toBeLeftStrict(this, received, expected);
};

function toBeRightStrict(
  context: MatcherState,
  received: Either<unknown, unknown>,
  expected?: unknown,
): MatcherResult {
  if (!received.isRight()) {
    return {
      pass: false,
      message: () =>
        `expected a Right but received Left(${String(received.extract())})`,
    };
  }

  if (expected !== undefined) {
    const actual = received.extract();
    const pass = context.equals(actual, expected);
    return {
      pass,
      actual,
      expected,
      message: () =>
        pass
          ? `expected Right(${String(actual)}) not to equal Right(${String(expected)})`
          : `expected Right(${String(actual)}) to equal Right(${String(expected)})`,
    };
  }

  return {
    pass: true,
    message: () => `expected not to be a Right`,
  };
}

export const toBeRight: Matcher = function (
  this: MatcherState,
  received: unknown, // must be unknown here
  expected?: unknown,
): MatcherResult {
  if (!Either.isEither(received)) {
    return {
      pass: false,
      message: () => `expected an Either but received ${String(received)}`,
    };
  }
  return toBeRightStrict(this, received, expected);
};
