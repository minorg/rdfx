import { fail } from "node:assert";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { Left, Right } from "purify-ts";
import { beforeAll, describe, it } from "vitest";
import type { Resource } from "../src/Resource.js";
import { ResourceSet } from "../src/ResourceSet.js";
import { Values } from "../src/Values.js";
import { testData } from "./testData.js";

describe("Values", () => {
  let focusResource: Resource;
  const propertyPath = testData.predicate;
  const values = Object.values(testData.objects);

  beforeAll(() => {
    focusResource = new ResourceSet({
      dataFactory,
      dataset: datasetFactory.dataset(),
    }).resource(testData.subject);
    for (const object of Object.values(testData.objects)) {
      focusResource.add(testData.predicate, object);
    }
  });

  it("chainMap", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).chainMap((_value, i) =>
        i === 1 ? Left(new Error("test")) : Right(true),
      ),
    ).toBeLeft();

    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).chainMap(() => Right(true)),
    ).toBeRight();
  });

  it("concat", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).concat(...values),
    ).toHaveLength(values.length * 2);
  });

  it("empty", ({ expect }) => {
    expect(Values.empty({ focusResource, propertyPath })).toHaveLength(0);
  });

  it("every", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).every((value, i) => {
        expect(value).toEqualRdfTerm(values[i]);
        return true;
      }),
    ).toStrictEqual(true);

    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).every((_, i) => i === 0),
    ).toStrictEqual(false);
  });

  it("filter", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      })
        .filter((_, i) => i === 1)
        .toArray(),
    ).toEqualRdfTermArray([values[1]]);
  });

  it("find", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).find(() => false),
    ).toBeLeft();

    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      })
        .find((_, i) => i === 1)
        .extract(),
    ).toEqualRdfTerm(values[1]);
  });

  it("flat", ({ expect }) => {
    expect(
      Values.fromArray<readonly number[]>({
        focusResource,
        propertyPath,
        values: [
          [1, 2],
          [3, 4],
        ],
      })
        .flat()
        .toArray(),
    ).toEqual([1, 2, 3, 4]);
  });

  it("flatMap", ({ expect }) => {
    expect(
      Values.fromArray<readonly number[]>({
        focusResource,
        propertyPath,
        values: [
          [1, 2],
          [3, 4],
        ],
      })
        .flatMap((values) => values.map((value) => value * 2))
        .toArray(),
    ).toEqual([2, 4, 6, 8]);
  });

  it("fromArray", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }),
    ).toHaveLength(values.length);
  });

  it("fromValue", ({ expect }) => {
    expect(
      Values.fromValue({
        focusResource,
        propertyPath,
        value: values[0],
      }),
    ).toHaveLength(1);
  });

  it("head", ({ expect }) => {
    expect(
      Values.empty({
        focusResource,
        propertyPath,
      }).head(),
    ).toBeLeft();

    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      })
        .head()
        .extract(),
    ).toEqualRdfTerm(values[0]);
  });

  it("iterator", ({ expect }) => {
    for (const value of Values.fromValue({
      focusResource,
      propertyPath,
      value: values[0],
    })) {
      expect(value).toBe(values[0]);
      return;
    }
    fail();
  });

  it("length", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values: [1, 2],
      }),
    ).toHaveLength(2);
  });

  it("map", ({ expect }) => {
    expect(
      Values.fromArray<number>({
        focusResource,
        propertyPath,
        values: [1, 2, 3, 4],
      })
        .map((value) => value * 2)
        .toArray(),
    ).toEqual([2, 4, 6, 8]);
  });

  it("some", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values,
      }).some((value) => value.equals(values[1])),
    ).toStrictEqual(true);
  });

  it("toArray", ({ expect }) => {
    expect(
      Values.fromArray({
        focusResource,
        propertyPath,
        values: [1, 2, 3],
      }).toArray(),
    ).toEqual([1, 2, 3]);
  });
});
