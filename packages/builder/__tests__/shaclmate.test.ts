import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { ResourceSet } from "@rdfx/resource";
import { ZazukoValidator } from "@shaclmate/validator";
import { beforeAll, describe, expect, it } from "vitest";
import { builder } from "../src/builder.js";
import {
  $Object,
  type sh_NodeShape,
  type sh_PropertyShape,
  type sh_Shape,
  type shaclmate_Operation,
  type shaclmate_OperationError,
  type shaclmate_Service,
} from "../src/shapes.js";
import "@rdfx/testing";
import { xsd } from "@tpluscode/rdf-ns-builders";
import { exTbox } from "./namespaces.js";
import { shaclmateCompilerInputDataset } from "./shaclmateCompilerInputDataset.js";

describe("shaclmate", () => {
  const { sh, shaclmate } = builder({ defaultNamespace: exTbox });

  const shaclmateCompilerInputValidator = new ZazukoValidator({
    shapesGraph: shaclmateCompilerInputDataset,
  });

  async function validate(
    ...instances: readonly (shaclmate_Service.Discriminated | sh_Shape)[]
  ): Promise<void> {
    expect(instances).not.toHaveLength(0);
    const resourceSet = new ResourceSet({
      dataFactory,
      dataset: datasetFactory.dataset(),
    });
    for (const instance of instances) {
      $Object.toRdfResource(instance, { resourceSet });
    }

    expect(shaclmateCompilerInputDataset.size).toBeGreaterThan(0);
    expect(
      (
        await shaclmateCompilerInputValidator.validate(resourceSet.dataset)
      ).unsafeCoerce().conforms,
    ).toStrictEqual(true);
  }

  describe("Service", () => {
    describe("$identifier", () => {
      it("string", async ({ expect }) => {
        const service = shaclmate.Service("Service", { operations: {} });
        await validate(service);
        expect(service.$identifier()).toEqualRdfTerm(exTbox.Service);
      });

      it("IRI", async () => {
        const service = shaclmate.Service(exTbox.Service, {
          name: "Service",
          operations: {},
        });
        await validate(service);
        expect(service.$identifier()).toEqualRdfTerm(exTbox.Service);
      });
    });

    describe("name", () => {
      it("inferred from identifier", async () => {
        const service = shaclmate.Service("Service", { operations: {} });
        await validate(service);
        expect(service.name).toStrictEqual("Service");
      });

      it("explicit", async () => {
        const service = shaclmate.Service("Service", {
          name: "ActualName",
          operations: {},
        });
        await validate(service);
        expect(service.name).toStrictEqual("ActualName");
      });
    });
  });

  describe("Operation", () => {
    describe("from shapes only", () => {
      let operation: shaclmate_Operation;
      let service: shaclmate_Service.Discriminated;

      beforeAll(async () => {
        service = shaclmate.Service("Service", {
          operations: {
            Operation1: {
              errors: [
                {
                  properties: {
                    detail: {
                      cardinality: "optional",
                      datatype: xsd.string,
                    },
                  },
                },
              ],
              input: {
                properties: {
                  inputProperty: {
                    cardinality: "required",
                    datatype: xsd.string,
                  },
                },
              },
              output: {
                node: sh.NodeShape(undefined, {
                  properties: {
                    outputProperty: {
                      cardinality: "required",
                      datatype: xsd.string,
                    },
                  },
                }),
              },
            },
          },
        });
        await validate(service);
        expect(service.operations).toHaveLength(1);
        operation = service.operations[0];
      });

      it("errors", ({ expect }) => {
        expect(operation.errors).toHaveLength(1);
        expect(operation.errors[0].termType).toStrictEqual(
          "shaclmate_OperationError",
        );
        const error = operation.errors[0] as shaclmate_OperationError;
        expect(error.properties).toHaveLength(1);
        expect(error.properties[0].termType).toStrictEqual("sh_PropertyShape");
        const errorProperty = error.properties[0] as sh_PropertyShape;
        expect(errorProperty.datatype.extract()).toEqualRdfTerm(xsd.string);
        expect(errorProperty.name.extract()).toStrictEqual("detail");
      });

      it("input", ({ expect }) => {
        const input = operation.input.extract();
        expect(input).toBeDefined();
        expect(input?.properties).toHaveLength(1);
        expect(input?.properties[0].termType).toStrictEqual("sh_PropertyShape");
        const inputProperty = input!.properties[0] as sh_PropertyShape;
        expect(inputProperty.datatype.extract()).toEqualRdfTerm(xsd.string);
        expect(inputProperty.name.extract()).toStrictEqual("inputProperty");
      });

      it("name", ({ expect }) => {
        expect(operation.name).toStrictEqual("Operation1");
      });

      it("output", ({ expect }) => {
        const output = operation.output.extract();
        expect(output).toBeDefined();
        expect(output?.maxCount.extract()).toStrictEqual(1n);
        expect(output?.minCount.extract()).toStrictEqual(1n);
        const outputNode = output?.node.extract();
        expect(outputNode).toBeDefined();
        expect(outputNode?.termType).toStrictEqual("sh_NodeShape");
        expect((outputNode as sh_NodeShape).properties).toHaveLength(1);
        expect(
          (outputNode as sh_NodeShape).properties[0].termType,
        ).toStrictEqual("sh_PropertyShape");
        const outputNodeProperty = (outputNode as sh_NodeShape)
          .properties[0] as sh_PropertyShape;
        expect(outputNodeProperty.datatype.extract()).toEqualRdfTerm(
          xsd.string,
        );
        expect(outputNodeProperty.name.extract()).toStrictEqual(
          "outputProperty",
        );
      });
    });

    describe("with HTTP bindings", () => {
      let operation: shaclmate_Operation;
      let service: shaclmate_Service.Discriminated;

      beforeAll(async () => {
        service = shaclmate.Service("Service", {
          operations: {
            Operation1: {
              errors: [
                {
                  httpBinding: {
                    statusCode: 502,
                  },
                  properties: {
                    detail: {
                      cardinality: "optional",
                      datatype: xsd.string,
                    },
                  },
                },
              ],
              input: {
                httpBinding: {
                  contentType: "application/json",
                },
                properties: {
                  inputProperty: {
                    cardinality: "required",
                    datatype: xsd.string,
                  },
                },
              },
              output: {
                httpBinding: {
                  contentType: "application/json",
                },
                node: sh.NodeShape(undefined, {
                  properties: {
                    outputProperty: {
                      cardinality: "required",
                      datatype: xsd.string,
                    },
                  },
                }),
              },
            },
          },
        });
        await validate(service);
        expect(service.operations).toHaveLength(1);
        operation = service.operations[0];
      });

      it("errors", ({ expect }) => {
        expect(operation.errors).toHaveLength(1);
        expect(operation.errors[0].termType).toStrictEqual(
          "shaclmate_OperationError",
        );
        const error = operation.errors[0] as shaclmate_OperationError;
        expect(error.httpBinding.extract()).toBeDefined();
        expect(error.httpBinding.extract()?.statusCode).toStrictEqual(502);
        expect(error.properties).toHaveLength(1);
        expect(error.properties[0].termType).toStrictEqual("sh_PropertyShape");
        const errorProperty = error.properties[0] as sh_PropertyShape;
        expect(errorProperty.datatype.extract()).toEqualRdfTerm(xsd.string);
        expect(errorProperty.name.extract()).toStrictEqual("detail");
      });

      it("input", ({ expect }) => {
        const input = operation.input.extract();
        expect(input).toBeDefined();
        expect(input?.httpBinding.extract()).toBeDefined();
        expect(
          input?.httpBinding.extract()?.contentType.extract(),
        ).toStrictEqual("application/json");
        expect(input?.properties).toHaveLength(1);
        expect(input?.properties[0].termType).toStrictEqual("sh_PropertyShape");
        const inputProperty = input!.properties[0] as sh_PropertyShape;
        expect(inputProperty.datatype.extract()).toEqualRdfTerm(xsd.string);
        expect(inputProperty.name.extract()).toStrictEqual("inputProperty");
      });

      it("output", ({ expect }) => {
        const output = operation.output.extract();
        expect(output).toBeDefined();
        expect(output?.httpBinding.extract()).toBeDefined();
        expect(
          output?.httpBinding.extract()?.contentType.extract(),
        ).toStrictEqual("application/json");
        expect(output?.maxCount.extract()).toStrictEqual(1n);
        expect(output?.minCount.extract()).toStrictEqual(1n);
        const outputNode = output?.node.extract();
        expect(outputNode).toBeDefined();
        expect(outputNode?.termType).toStrictEqual("sh_NodeShape");
        expect((outputNode as sh_NodeShape).properties).toHaveLength(1);
        expect(
          (outputNode as sh_NodeShape).properties[0].termType,
        ).toStrictEqual("sh_PropertyShape");
        const outputNodeProperty = (outputNode as sh_NodeShape)
          .properties[0] as sh_PropertyShape;
        expect(outputNodeProperty.datatype.extract()).toEqualRdfTerm(
          xsd.string,
        );
        expect(outputNodeProperty.name.extract()).toStrictEqual(
          "outputProperty",
        );
      });
    });

    it("reuse error", async () => {
      const reusableError = shaclmate.OperationError("Error", {
        httpBinding: {
          statusCode: 502,
        },
        properties: {
          detail: {
            cardinality: "optional",
            datatype: xsd.string,
          },
        },
      });

      const service = shaclmate.Service("Service", {
        operations: {
          Operation1: {
            errors: [reusableError],
          },
        },
      });
      await validate(service);
      expect(service.operations).toHaveLength(1);
      const operation = service.operations[0];
      expect(operation.errors).toHaveLength(1);
      const actualError = operation.errors[0] as shaclmate_OperationError;
      expect(actualError.$identifier()).toEqualRdfTerm(
        reusableError.$identifier(),
      );
      expect(actualError.httpBinding.extract()).toBeDefined();
      expect(actualError.httpBinding.extract()?.statusCode).toStrictEqual(502);
      expect(actualError.properties).toHaveLength(1);
      expect(actualError.properties[0].termType).toStrictEqual(
        "sh_PropertyShape",
      );
      const actualErrorProperty = actualError.properties[0] as sh_PropertyShape;
      expect(actualErrorProperty.datatype.extract()).toEqualRdfTerm(xsd.string);
      expect(actualErrorProperty.name.extract()).toStrictEqual("detail");
    });
  });
});
