import type { NamedNode } from "@rdfjs/types";
import dataFactory from "@rdfx/data-factory";
import type { NamespaceBuilder } from "@rdfx/iri";
import { skos as _namespace } from "@tpluscode/rdf-ns-builders";
import { Maybe } from "purify-ts";
import type { BuilderBuilderParameters } from "./BuilderBuilderParameters.js";
import type { sh as shBuilderBuilder } from "./sh.js";
import {
  shaclmate_Operation,
  shaclmate_OperationError,
  shaclmate_OperationErrorHttpBinding,
  shaclmate_OperationInput,
  shaclmate_OperationInputHttpBinding,
  shaclmate_OperationOutput,
  shaclmate_OperationOutputHttpBinding,
  shaclmate_Service,
} from "./shapes.js";

export function shaclmate<DefaultNamespaceT extends NamespaceBuilder>({
  defaultNamespace,
  shBuilder,
  toIri,
}: BuilderBuilderParameters<DefaultNamespaceT> & {
  shBuilder: ReturnType<typeof shBuilderBuilder<DefaultNamespaceT>>;
}) {
  type DefaultNamespaceKey = keyof DefaultNamespaceT & string;
  type ShBuilder = ReturnType<typeof shBuilderBuilder<DefaultNamespaceT>>;

  /**
   * Reusable operation error.
   *
   * Only accepts and forwards a small subset of node shape properties.
   */
  function OperationError(
    $identifier:
      | Parameters<ShBuilder["NodeShape"]>[0]
      | (() => shaclmate_OperationError.Identifier),
    parameters?: Pick<
      NonNullable<Parameters<ShBuilder["NodeShape"]>[1]>,
      "properties"
    > & {
      httpBinding?:
        | Parameters<typeof shaclmate_OperationErrorHttpBinding.createUnsafe>[0]
        | Maybe<shaclmate_OperationErrorHttpBinding>;
    },
  ): shaclmate_OperationError.Discriminated {
    const { httpBinding, properties } = parameters ?? {};

    const nodeShape = shBuilder.NodeShape(
      typeof $identifier === "function" ? $identifier() : $identifier,
      {
        properties,
      },
    );
    return shaclmate_OperationError.createUnsafe({
      ...nodeShape,
      httpBinding: Maybe.isMaybe(httpBinding)
        ? httpBinding
        : Maybe.fromNullable(httpBinding).map(
            shaclmate_OperationErrorHttpBinding.createUnsafe,
          ),
    });
  }

  return {
    namespace: _namespace as NamespaceBuilder<keyof typeof _namespace>,

    OperationError,

    Service: (
      $identifier: DefaultNamespaceKey | NamedNode,
      parameters?: Omit<
        Parameters<typeof shaclmate_Service.createUnsafe<DefaultNamespaceT>>[0],
        "$defaultNamespace" | "$identifier" | "name" | "operations"
      > & {
        readonly name?: string;
        readonly operations?: Record<
          string,
          Omit<
            NonNullable<
              Parameters<
                typeof shaclmate_Operation.createUnsafe<DefaultNamespaceT>
              >[0]
            >,
            "$defaultNamespace" | "errors" | "input" | "name" | "output"
          > & {
            errors?: readonly NonNullable<
              Parameters<typeof OperationError>[1] & {
                $identifier?: Parameters<typeof OperationError>[0];
              }
            >[];
            /**
             * Operation input.
             *
             * Only accepts and forwards a small subset of node shape properties.
             */
            input?: Pick<
              NonNullable<Parameters<ShBuilder["NodeShape"]>[1]>,
              "properties"
            > & {
              httpBinding?: Parameters<
                typeof shaclmate_OperationInputHttpBinding.createUnsafe
              >[0];
            };
            /**
             * Operation input.
             *
             * Only accepts and forwards a small subset of property shape properties.
             */
            output?: Pick<
              NonNullable<Parameters<ShBuilder["PropertyShape"]>[1]>,
              "cardinality" | "datatype" | "maxCount" | "minCount" | "node"
            > & {
              httpBinding?: Parameters<
                typeof shaclmate_OperationOutputHttpBinding.createUnsafe
              >[0];
            };
          }
        >;
      },
    ): shaclmate_Service.Discriminated => {
      const serviceIdentifier = toIri($identifier);
      let {
        operations: operationsRecord,
        name: serviceName,
        ...otherServiceParameters
      } = parameters ?? {};

      if (!serviceName) {
        if (typeof $identifier === "string") {
          serviceName = $identifier;
        } else {
          throw new Error("no service name");
        }
      }

      const operations: shaclmate_Operation.Discriminated[] = Object.entries(
        operationsRecord ?? {},
      ).map(([operationName, operationsRecordValue]) => {
        const { errors, input, output, ...otherParameters } =
          operationsRecordValue;

        return shaclmate_Operation.createUnsafe({
          ...otherParameters,
          errors: errors
            ? errors.map((error) => OperationError(error.$identifier, error))
            : undefined,
          input: Maybe.fromNullable(input).map((input) => {
            const { httpBinding, properties } = input;
            const nodeShape = shBuilder.NodeShape(undefined, {
              properties,
            });
            return shaclmate_OperationInput.createUnsafe({
              ...nodeShape,
              httpBinding: httpBinding
                ? shaclmate_OperationInputHttpBinding.createUnsafe(httpBinding)
                : undefined,
            });
          }),
          name: operationName,
          output: Maybe.fromNullable(output).map((output) => {
            let {
              cardinality,
              datatype,
              httpBinding,
              maxCount,
              minCount,
              node,
            } = output;

            if (
              cardinality === undefined &&
              maxCount === undefined &&
              minCount === undefined
            ) {
              cardinality = "required";
            }

            const propertyShape = shBuilder.PropertyShape(undefined, {
              cardinality,
              datatype,
              maxCount,
              minCount,
              node,
              path: dataFactory.namedNode(
                `urn:shaclmate:service:${encodeURIComponent(serviceName)}:operation:${encodeURIComponent(operationName)}:output`,
              ),
            });

            return shaclmate_OperationOutput.createUnsafe({
              ...propertyShape,
              httpBinding: httpBinding
                ? shaclmate_OperationOutputHttpBinding.createUnsafe(httpBinding)
                : undefined,
            });
          }),
        });
      });

      return shaclmate_Service.createUnsafe<DefaultNamespaceT>({
        ...otherServiceParameters,
        $defaultNamespace: defaultNamespace,
        $identifier: serviceIdentifier,
        name: serviceName,
        operations,
      });
    },
  };
}
