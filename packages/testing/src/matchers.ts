import {
  toBeRdfDatasetContaining,
  toBeRdfDatasetMatching,
  toBeRdfDatasetOfSize,
  toBeRdfIsomorphic,
  toEqualRdfQuad,
  toEqualRdfQuadArray,
  toEqualRdfTerm,
  toEqualRdfTermArray,
} from "./jestRdfMatchers.js";
import { toBeLeft, toBeRight } from "./purifyMatchers.js";
import { toEqualRdfTermSet } from "./rdfxRdfMatchers.js";

export const matchers = {
  toBeRdfDatasetContaining,
  toBeRdfDatasetMatching,
  toBeRdfDatasetOfSize,
  toBeRdfIsomorphic,
  toEqualRdfQuad,
  toEqualRdfQuadArray,
  toEqualRdfTerm,
  toEqualRdfTermArray,
  toEqualRdfTermSet,
  toBeLeft,
  toBeRight,
};
