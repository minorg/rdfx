// biome-ignore-all lint/correctness/noUnusedVariables: namespace declaration merging
import type {
  BlankNode,
  Literal,
  NamedNode,
  Quad_Graph,
  Variable,
} from "@rdfjs/types";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { expandIri, type NamespaceBuilder } from "@rdfx/iri";
import { LiteralFactory } from "@rdfx/literal";
import {
  PropertyPath as RdfxResourcePropertyPath,
  type Resource,
  ResourceSet,
} from "@rdfx/resource";
import { NTriplesIdentifier } from "@rdfx/string";
import { Either, Left, Maybe, Right } from "purify-ts";

export type $_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object,
> = (parameters: {
  graph: Exclude<Quad_Graph, Variable> | undefined;
  ignoreRdfType: boolean;
  object: ObjectT;
  resource: Resource<IdentifierT>;
  resourceSet: ResourceSet;
}) => void;

namespace $Array {
  export function is<ItemT>(
    itemTypeGuard: $TypeGuardFunction<ItemT>,
  ): $TypeGuardFunction<readonly ItemT[]> {
    return (value): value is readonly ItemT[] =>
      Array.isArray(value) &&
      (value as readonly unknown[]).every(itemTypeGuard);
  }
}

namespace $Array {
  export function validate<ItemSchemaT, ItemValueT>(
    validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
  ): $ValidationFunction<
    $Collection.Schema<ItemSchemaT>,
    readonly ItemValueT[]
  > {
    return (schema, valueArray) => {
      if (
        schema.minCount !== undefined &&
        valueArray.length < schema.minCount
      ) {
        return Left(
          new Error(
            `value array has length (${valueArray.length}) less than minCount (${schema.minCount})`,
          ),
        ) as Either<Error, readonly ItemValueT[]>;
      }

      return Either.sequence(
        valueArray.map((value) => validateItem(schema.itemType, value)),
      ) as Either<Error, readonly ItemValueT[]>;
    };
  }
}

namespace $BigInt {
  export const fromJs: $FromJsFunction<bigint | number | string, bigint> = (
    value,
  ) => Either.encase(() => BigInt(value));
}

namespace $BigInt {
  export const is: $TypeGuardFunction<bigint> = (value) =>
    typeof value === "bigint";
}

namespace $BlankNode {
  export const is: $TypeGuardFunction<BlankNode> = (
    value,
  ): value is BlankNode =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "BlankNode" &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "value" in value &&
    typeof value["value"] === "string";
}

namespace $BlankNode {
  export function parse(identifier: string): Either<Error, BlankNode> {
    return $Identifier
      .parse(identifier)
      .chain((identifier) =>
        identifier.termType === "BlankNode"
          ? Right(identifier)
          : Left(new Error("expected identifier to be BlankNode")),
      ) as Either<Error, BlankNode>;
  }
}

namespace $Boolean {
  export const is: $TypeGuardFunction<boolean> = (value) =>
    typeof value === "boolean";
}

namespace $Collection {
  export interface Schema<ItemSchemaT> {
    readonly itemType: ItemSchemaT;
    readonly kind: "List" | "Set";
    readonly minCount?: number;
  }
}

/**
 * Remove undefined values from a record.
 */
function $compactRecord<KeyT extends string, ValueT extends {}>(
  record: Record<KeyT, ValueT | undefined>,
): Record<KeyT, ValueT> {
  return globalThis.Object.entries(record).reduce(
    (definedProperties, [propertyName, propertyValue]) => {
      if (propertyValue !== undefined) {
        definedProperties[propertyName as KeyT] = propertyValue as ValueT;
      }
      return definedProperties;
    },
    {} as Record<KeyT, ValueT>,
  );
}

/**
 * A NamedNode<IriT extends string> where IriT must be a string literal or union of string literals, not a string.
 */
type $ConstNamedNode<IriT extends string> = NamedNode<$PrimitiveLiteral<IriT>>;

namespace $ConstNamedNode {
  export function fromJs<IriT extends string>(
    value: IriT | $ConstNamedNode<IriT>,
    _options: { defaultNamespace: NamespaceBuilder | undefined },
  ): Either<Error, $ConstNamedNode<IriT>> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return Either.of(
          dataFactory.namedNode<IriT>(
            value,
          ) as unknown as $ConstNamedNode<IriT>,
        );
    }
  }
}

namespace $DefaultValue {
  export function fromJs<
    ItemSourceT,
    ItemTargetT,
    DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
    defaultValue: ItemSourceT,
  ): $FromJsFunction<ItemSourceT | undefined, ItemTargetT, DefaultNamespaceT> {
    return (value, options) => {
      if (typeof value === "undefined") {
        return itemFromJs(defaultValue, options);
      }
      return itemFromJs(value, options);
    };
  }
}

export type $EqualsResult = Either<$EqualsResult.Unequal, true>;

export namespace $EqualsResult {
  export const Equal: $EqualsResult = Right(true);

  export function fromBooleanEqualsResult(
    left: any,
    right: any,
    equalsResult: boolean | $EqualsResult,
  ): $EqualsResult {
    if (typeof equalsResult !== "boolean") {
      return equalsResult;
    }

    if (equalsResult) {
      return Equal;
    }

    return Left({ left, right, type: "boolean" });
  }

  export type Unequal =
    | {
        readonly left: {
          readonly array: readonly any[];
          readonly element: any;
          readonly elementIndex: number;
        };
        readonly right: {
          readonly array: readonly any[];
          readonly unequals: readonly Unequal[];
        };
        readonly type: "array-element";
      }
    | {
        readonly left: readonly any[];
        readonly right: readonly any[];
        readonly type: "array-length";
      }
    | { readonly left: any; readonly right: any; readonly type: "boolean" }
    | { readonly right: any; readonly type: "left-null" }
    | {
        readonly left: any;
        readonly right: any;
        readonly propertyName: string;
        readonly propertyValuesUnequal: Unequal;
        readonly type: "property";
      }
    | { readonly left: any; readonly type: "right-null" };
}

namespace $Float {
  export const is: $TypeGuardFunction<number> = (value) =>
    typeof value === "number";
}

type $FromJsFunction<
  SourceT,
  TargetT,
  DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
> = (
  source: SourceT,
  options: { defaultNamespace: DefaultNamespaceT | undefined },
) => Either<Error, TargetT>;

type $Identifier = BlankNode | NamedNode;

namespace $Identifier {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    value: $Identifier | (keyof DefaultNamespaceT & string) | undefined,
    { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
  ): Either<Error, $Identifier> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return expandIri(value, { dataFactory: dataFactory, defaultNamespace });
      case "undefined":
        return Either.of(dataFactory.blankNode());
    }
  }
}

namespace $Identifier {
  export const is: $TypeGuardFunction<$Identifier> = (value) =>
    $BlankNode.is(value) || $NamedNode.is(value);
}

namespace $Identifier {
  export const parse = NTriplesIdentifier.parser(dataFactory);
}

namespace $Identifier {
  export type Thunk = () => $Identifier;

  export namespace Thunk {
    export function fromJs<
      DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
    >(
      identifier:
        | Thunk
        | $Identifier
        | (keyof DefaultNamespaceT & string)
        | undefined,
      { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
    ): Either<Error, Thunk> {
      switch (typeof identifier) {
        case "function":
          return Either.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return Either.of(() => captureIdentifier);
        }
        case "string":
          return expandIri(identifier, {
            dataFactory: dataFactory,
            defaultNamespace,
          }).map((iri) => () => iri);
        case "undefined": {
          const captureIdentifier = dataFactory.blankNode();
          return Either.of(() => captureIdentifier);
        }
      }
    }
  }
}

function $identityFromJsFunction<T>(
  value: T,
  _options: { defaultNamespace: NamespaceBuilder | undefined },
): Either<Error, T> {
  return Either.of(value);
}

function $identityValidationFunction<T>(
  _schema: unknown,
  value: T,
): Either<Error, T> {
  return Either.of(value);
}

namespace $LangString {
  export const is: $TypeGuardFunction<Literal> = (value): value is Literal =>
    $Literal.is(value) &&
    value.datatype.equals($rdf_langString) &&
    value.language.length > 0;
}

namespace $List {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    readonly ItemSourceT[],
    readonly ItemTargetT[],
    DefaultNamespaceT
  > {
    return (value, options) =>
      Either.sequence(
        value.map((value) => itemFromJs(value, options)),
      ) as Either<Error, readonly ItemTargetT[]>;
  }
}

namespace $Literal {
  export const fromJs: $FromJsFunction<
    bigint | boolean | Date | number | string | Literal,
    Literal
  > = (value) => {
    if (typeof value === "object") {
      if (value instanceof Date) {
        return Either.of($literalFactory.date(value));
      }
      return Either.of(value);
    }

    return Either.of($literalFactory.primitive(value));
  };
}

namespace $Literal {
  export const is: $TypeGuardFunction<Literal> = (value): value is Literal =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "Literal" &&
    "datatype" in value &&
    $NamedNode.is(value["datatype"]) &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "language" in value &&
    typeof value["language"] === "string" &&
    "value" in value &&
    typeof value["value"] === "string";
}

const $literalFactory = new LiteralFactory({ dataFactory: dataFactory });

namespace $Maybe {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    ItemSourceT | Maybe<ItemTargetT> | undefined,
    Maybe<ItemTargetT>,
    DefaultNamespaceT
  > {
    return (value, options) => {
      switch (typeof value) {
        case "object": {
          if (Maybe.isMaybe(value)) {
            return Either.of(value as Maybe<ItemTargetT>);
          }
          break;
        }
        case "undefined":
          return Either.of(Maybe.empty());
      }

      return itemFromJs(value, options).map(Maybe.of);
    };
  }
}

namespace $Maybe {
  export function is<ItemT>(
    itemTypeGuard: $TypeGuardFunction<ItemT>,
  ): $TypeGuardFunction<Maybe<ItemT>> {
    return (value): value is Maybe<ItemT> =>
      Maybe.isMaybe(value) && value.map(itemTypeGuard).orDefault(true);
  }
}

namespace $Maybe {
  export interface Schema<ItemSchemaT> {
    readonly itemType: ItemSchemaT;
    readonly kind: "Option";
  }
}

namespace $Maybe {
  export function validate<ItemSchemaT, ItemValueT>(
    validateItem: $ValidationFunction<ItemSchemaT, ItemValueT>,
  ) {
    return (
      schema: $Maybe.Schema<ItemSchemaT>,
      valueMaybe: Maybe<ItemValueT>,
    ): Either<Error, Maybe<ItemValueT>> =>
      valueMaybe
        .map((value) =>
          validateItem(schema.itemType, value).map(() => valueMaybe),
        )
        .orDefault(Either.of(valueMaybe));
  }
}

function $monkeyPatchObject<T extends object>(
  obj: T,
  methods: { toJson?: (obj: T) => object; $toString?: (obj: T) => string },
): T {
  if (
    methods.toJson &&
    (!globalThis.Object.prototype.hasOwnProperty.call(obj, "toJSON") ||
      typeof (obj as any).toJSON === "function")
  ) {
    const toJsonMethod = methods.toJson;
    (obj as any).toJSON = function (this: T, _key: string) {
      return toJsonMethod(this);
    };
  }

  if (
    methods.$toString &&
    (!globalThis.Object.prototype.hasOwnProperty.call(obj, "toString") ||
      typeof (obj as any).toJSON === "function")
  ) {
    const toStringMethod = methods.$toString;
    (obj as any).toString = function (this: T) {
      return toStringMethod(this);
    };
  }

  return obj;
}

namespace $NamedNode {
  export function fromJs<
    DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    value: NamedNode | (keyof DefaultNamespaceT & string),
    { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
  ): Either<Error, NamedNode> {
    switch (typeof value) {
      case "object":
        return Either.of(value);
      case "string":
        return expandIri(value, { dataFactory: dataFactory, defaultNamespace });
    }
  }
}

namespace $NamedNode {
  export const is: $TypeGuardFunction<NamedNode> = (
    value,
  ): value is NamedNode =>
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value["termType"] === "NamedNode" &&
    "equals" in value &&
    typeof value["equals"] === "function" &&
    "value" in value &&
    typeof value["value"] === "string";
}

namespace $NamedNode {
  export function parse(identifier: string): Either<Error, NamedNode> {
    return $Identifier
      .parse(identifier)
      .chain((identifier) =>
        identifier.termType === "NamedNode"
          ? Right(identifier)
          : Left(new Error("expected identifier to be NamedNode")),
      ) as Either<Error, NamedNode>;
  }
}

namespace $NamedNode {
  export type Thunk = () => NamedNode;

  export namespace Thunk {
    export function fromJs<
      DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
    >(
      identifier: Thunk | NamedNode | (keyof DefaultNamespaceT & string),
      { defaultNamespace }: { defaultNamespace: DefaultNamespaceT | undefined },
    ): Either<Error, Thunk> {
      switch (typeof identifier) {
        case "function":
          return Either.of(identifier);
        case "object": {
          const captureIdentifier = identifier;
          return Either.of(() => captureIdentifier);
        }
        case "string": {
          return expandIri(identifier, {
            dataFactory: dataFactory,
            defaultNamespace,
          }).map((iri) => () => iri);
        }
      }
    }
  }
}

type $Primitive = bigint | boolean | number | string;

export type $PrimitiveLiteral<
  T extends W,
  W extends $Primitive = $Primitive,
> = true extends
  | (bigint extends W ? ([bigint] extends [T] ? true : false) : false)
  | (boolean extends W ? ([boolean] extends [T] ? true : false) : false)
  | (number extends W ? ([number] extends [T] ? true : false) : false)
  | (string extends W ? ([string] extends [T] ? true : false) : false)
  ? never
  : T;

export type $PropertyPath = RdfxResourcePropertyPath;

export namespace $PropertyPath {
  export const schema: Readonly<object> = {};

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    Resource.Identifier,
    $PropertyPath
  > = RdfxResourcePropertyPath.toResource;

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    $PropertyPath,
    Resource.Identifier
  > = (value, options) => [
    toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const $toString = RdfxResourcePropertyPath.toString;

  export const is: $TypeGuardFunction<$PropertyPath> = (
    value,
  ): value is $PropertyPath => {
    if (
      typeof value !== "object" ||
      value === null ||
      !("termType" in value) ||
      typeof value["termType"] !== "string"
    ) {
      return false;
    }

    switch (value["termType"]) {
      case "AlternativePath":
      case "SequencePath":
        return (
          "members" in value &&
          Array.isArray(value["members"]) &&
          (value["members"] as readonly unknown[]).every(is)
        );
      case "InversePath":
      case "OneOrMorePath":
      case "ZeroOrMorePath":
      case "ZeroOrOnePath":
        return "path" in value && is(value["path"]);
      case "NamedNode":
        return "value" in value && typeof value["value"] === "string";
      default:
        return false;
    }
  };
}

const $rdf_first = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#first",
);

const $rdf_langString = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#langString",
);

const $rdf_nil = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#nil",
);

const $rdf_object = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#object",
);

const $rdf_predicate = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#predicate",
);

const $rdf_Property = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#Property",
);

const $rdf_rest = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#rest",
);

const $rdf_Statement = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#Statement",
);

const $rdf_subject = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#subject",
);

const $rdf_type = dataFactory.namedNode(
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
);

const $rdfs_Class = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#Class",
);

const $rdfs_comment = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#comment",
);

const $rdfs_domain = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#domain",
);

const $rdfs_isDefinedBy = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#isDefinedBy",
);

const $rdfs_label = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#label",
);

const $rdfs_range = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#range",
);

const $rdfs_seeAlso = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#seeAlso",
);

const $rdfs_subClassOf = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#subClassOf",
);

const $rdfs_subPropertyOf = dataFactory.namedNode(
  "http://www.w3.org/2000/01/rdf-schema#subPropertyOf",
);

function $sequenceRecord<T extends Record<string, unknown>>(
  record: { [K in keyof T]: Either<Error, T[K]> },
): Either<Error, T> {
  const result: { [K in keyof T]?: T[K] } = {};

  for (const key of globalThis.Object.keys(record) as Array<keyof T>) {
    const either = record[key];
    if (either.isLeft()) {
      return either as unknown as Either<Error, T>;
    }
    result[key] = either.extract() as T[typeof key];
  }

  return Right(result as T);
}

namespace $Set {
  export function fromJsScalar<
    DefaultNamespaceT extends NamespaceBuilder,
    ItemSourceT,
    ItemTargetT,
  >(
    itemFromJs: $FromJsFunction<ItemSourceT, ItemTargetT, DefaultNamespaceT>,
  ): $FromJsFunction<
    ItemSourceT | readonly ItemSourceT[] | undefined,
    readonly ItemTargetT[],
    DefaultNamespaceT
  > {
    return (value, options) => {
      if (typeof value === "undefined") {
        return Either.of<Error, readonly ItemTargetT[]>(
          [] as unknown as readonly ItemTargetT[],
        );
      }
      if (Array.isArray(value)) {
        return Either.sequence(
          value.map((value) => itemFromJs(value, options)),
        ) as Either<Error, readonly ItemTargetT[]>;
      }
      return itemFromJs(value as ItemSourceT, options).map((value) => [
        value,
      ]) as Either<Error, readonly ItemTargetT[]>;
    };
  }
}

/**
 * Compare two values for strict equality (===), returning an $EqualsResult rather than a boolean.
 */
function $strictEquals<T extends bigint | boolean | number | string>(
  left: T,
  right: T,
): $EqualsResult {
  return $EqualsResult.fromBooleanEqualsResult(left, right, left === right);
}

namespace $String {
  export const is: $TypeGuardFunction<string> = (value) =>
    typeof value === "string";
}

type $Term = BlankNode | Literal | NamedNode;

namespace $Term {
  export const is: $TypeGuardFunction<$Term> = (value) =>
    $BlankNode.is(value) || $Literal.is(value) || $NamedNode.is(value);
}

export type $ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object,
> = (
  object: ObjectT,
  options?: {
    graph?: Exclude<Quad_Graph, Variable>;
    ignoreRdfType?: boolean;
    resourceSet?: ResourceSet;
  },
) => Resource<IdentifierT>;

export type $ToRdfResourceValuesFunction<
  ValueT,
  ReturnT extends $Term = $Term,
> = (
  value: ValueT,
  options: {
    graph?: Exclude<Quad_Graph, Variable>;
    ignoreRdfType?: boolean;
    propertyPath: $PropertyPath;
    resource: Resource;
    resourceSet: ResourceSet;
  },
) => ReturnT[];

export type $ToStringFunction<T> = (value: T) => string;

export type $ToStringRecordFunction<T> = (value: T) => Record<string, string>;

type $TypeGuardFunction<T> = (value: unknown) => value is T;

type $ValidationFunction<SchemaT, ValueT> = (
  schema: SchemaT,
  value: ValueT,
) => Either<Error, ValueT>;

function $wrap_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends { $identifier: () => IdentifierT },
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<IdentifierT, ObjectT>,
): $ToRdfResourceFunction<IdentifierT, ObjectT>;
function $wrap_ToRdfResourceFunction<
  _IdentifierT extends BlankNode,
  ObjectT extends object,
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<BlankNode, ObjectT>,
): $ToRdfResourceFunction<BlankNode, ObjectT>;
function $wrap_ToRdfResourceFunction<
  IdentifierT extends Resource.Identifier,
  ObjectT extends object & { $identifier?: () => IdentifierT },
>(
  _toRdfResourceFunction: $_ToRdfResourceFunction<IdentifierT, ObjectT>,
): $ToRdfResourceFunction<IdentifierT, ObjectT> {
  return (object, options) => {
    let { graph, ignoreRdfType = false, resourceSet } = options ?? {};
    if (!resourceSet) {
      resourceSet = new ResourceSet({
        dataFactory: dataFactory,
        dataset: datasetFactory.dataset(),
      });
    }
    const resource = (
      object.$identifier
        ? resourceSet.resource(object.$identifier())
        : resourceSet.resource(dataFactory.blankNode())
    ) as Resource<IdentifierT>;
    _toRdfResourceFunction({
      graph,
      ignoreRdfType,
      object,
      resource,
      resourceSet,
    });
    return resource;
  };
}

const $xsd_boolean = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#boolean",
);

const $xsd_double = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#double",
);

const $xsd_int = dataFactory.namedNode("http://www.w3.org/2001/XMLSchema#int");

const $xsd_integer = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#integer",
);

const $xsd_string = dataFactory.namedNode(
  "http://www.w3.org/2001/XMLSchema#string",
);

type skos_OrderedCollectionDifferentia = {
  readonly $identifier: () => skos_OrderedCollectionDifferentia.Identifier;

  readonly memberList: Maybe<readonly NamedNode[]>;
};

namespace skos_OrderedCollectionDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_OrderedCollectionDifferentia.Identifier,
    skos_OrderedCollectionDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        skos_OrderedCollectionDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      skos_OrderedCollectionDifferentia.schema.properties.memberList.path,
      parameters.object.memberList.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  [item],
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<skos_OrderedCollectionDifferentia, "$identifier">
  > = (_skosOrderedCollectionDifferentia) =>
    `skos_OrderedCollectionDifferentia(${JSON.stringify(
      skos_OrderedCollectionDifferentia.toStringRecord(
        _skosOrderedCollectionDifferentia,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_OrderedCollectionDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_OrderedCollectionDifferentia.Discriminated> = (
    parameters,
  ) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("skos_OrderedCollectionDifferentia" as const),
      memberList: $Maybe
        .fromJs($List.fromJs($NamedNode.fromJs))(parameters.memberList, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            skos_OrderedCollectionDifferentia.schema.properties.memberList.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: skos_OrderedCollectionDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => skos_OrderedCollectionDifferentia.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly memberList?:
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[]
      | Maybe<readonly NamedNode[]>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_OrderedCollectionDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => skos_OrderedCollectionDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_OrderedCollectionDifferentia & {
    readonly termType: "skos_OrderedCollectionDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_OrderedCollectionDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_OrderedCollectionDifferentia";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_OrderedCollectionDifferentia> = (
    value: unknown,
  ): value is skos_OrderedCollectionDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "memberList" in value &&
    $Maybe.is($Array.is($NamedNode.is))(value["memberList"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      memberList: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#memberList",
        ),
        type: {
          itemType: {
            itemType: { kind: "Iri" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode(
        "http://www.w3.org/2004/02/skos/core#OrderedCollection",
      ),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_OrderedCollectionDifferentia.Identifier,
    skos_OrderedCollectionDifferentia
  > = $wrap_ToRdfResourceFunction<
    skos_OrderedCollectionDifferentia.Identifier,
    skos_OrderedCollectionDifferentia
  >(skos_OrderedCollectionDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_OrderedCollectionDifferentia,
    NamedNode
  > = (value, options) => [
    skos_OrderedCollectionDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<skos_OrderedCollectionDifferentia, "$identifier">
  > = (_skosOrderedCollectionDifferentia) =>
    $compactRecord({
      $identifier: _skosOrderedCollectionDifferentia.$identifier().toString(),
    });
}

type skos_BaseResource = {
  readonly $identifier: () => skos_BaseResource.Identifier;

  readonly altLabels: readonly rdfx_LangStringOrString[];

  readonly definition: readonly rdfx_LangStringOrString[];

  readonly deprecated: Maybe<boolean>;

  readonly hiddenLabels: readonly rdfx_LangStringOrString[];

  readonly notations: readonly Literal[];

  readonly prefLabel: readonly rdfx_LangStringOrString[];

  readonly seeAlso: readonly (NamedNode | Literal)[];

  readonly type: readonly NamedNode[];
};

namespace skos_BaseResource {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_BaseResource.Identifier,
    skos_BaseResource
  > = (parameters) => {
    parameters.resource.add(
      skos_BaseResource.schema.properties.altLabels.path,
      parameters.object.altLabels.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.altLabels.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.definition.path,
      parameters.object.definition.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.definition.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.deprecated.path,
      parameters.object.deprecated
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.hiddenLabels.path,
      parameters.object.hiddenLabels.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.hiddenLabels.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.notations.path,
      parameters.object.notations.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.prefLabel.path,
      parameters.object.prefLabel.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.prefLabel.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.seeAlso.path,
      parameters.object.seeAlso.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.type.path,
      parameters.object.type.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<skos_BaseResource, "$identifier">
  > = (_skosBaseResource) =>
    `skos_BaseResource(${JSON.stringify(skos_BaseResource.toStringRecord(_skosBaseResource))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_BaseResource.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_BaseResource.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("skos_BaseResource" as const),
      altLabels: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.altLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.altLabels.type,
            value,
          ),
        ),
      definition: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.definition, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.definition.type,
            value,
          ),
        ),
      deprecated: $Maybe
        .fromJs($identityFromJsFunction)(parameters.deprecated, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.deprecated.type,
            value,
          ),
        ),
      hiddenLabels: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.hiddenLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.hiddenLabels.type,
            value,
          ),
        ),
      notations: $Set
        .fromJsScalar($Literal.fromJs)(parameters.notations, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.notations.type,
            value,
          ),
        ),
      prefLabel: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.prefLabel, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.prefLabel.type,
            value,
          ),
        ),
      seeAlso: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.seeAlso, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.seeAlso.type,
            value,
          ),
        ),
      type: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.type, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.type.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: skos_BaseResource.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => skos_BaseResource.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly altLabels?: string | Literal | readonly (string | Literal)[];
    readonly definition?: string | Literal | readonly (string | Literal)[];
    readonly deprecated?: boolean | Maybe<boolean>;
    readonly hiddenLabels?: string | Literal | readonly (string | Literal)[];
    readonly notations?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly prefLabel?: string | Literal | readonly (string | Literal)[];
    readonly seeAlso?: (NamedNode | Literal) | readonly (NamedNode | Literal)[];
    readonly type?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_BaseResource.CreateParameters<$DefaultNamespaceT>,
  ) => skos_BaseResource.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_BaseResource & {
    readonly termType: "skos_BaseResource";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_BaseResource.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_BaseResource";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_BaseResource> = (
    value: unknown,
  ): value is skos_BaseResource =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "altLabels" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["altLabels"]) &&
    "definition" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["definition"]) &&
    "deprecated" in value &&
    $Maybe.is($Boolean.is)(value["deprecated"]) &&
    "hiddenLabels" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["hiddenLabels"]) &&
    "notations" in value &&
    $Array.is($Literal.is)(value["notations"]) &&
    "prefLabel" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["prefLabel"]) &&
    "seeAlso" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["seeAlso"]) &&
    "type" in value &&
    $Array.is($NamedNode.is)(value["type"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      altLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#altLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      definition: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#definition",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      deprecated: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/2002/07/owl#deprecated"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      hiddenLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#hiddenLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      notations: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#notation",
        ),
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      prefLabel: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#prefLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      seeAlso: {
        kind: "Shacl",
        path: $rdfs_seeAlso,
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      type: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_BaseResource.Identifier,
    skos_BaseResource
  > = $wrap_ToRdfResourceFunction<
    skos_BaseResource.Identifier,
    skos_BaseResource
  >(skos_BaseResource._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_BaseResource,
    NamedNode
  > = (value, options) => [
    skos_BaseResource.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<skos_BaseResource, "$identifier">
  > = (_skosBaseResource) =>
    $compactRecord({ $identifier: _skosBaseResource.$identifier().toString() });
}

export type skos_OrderedCollection = skos_BaseResource &
  skos_OrderedCollectionDifferentia;

export namespace skos_OrderedCollection {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_OrderedCollection.Identifier,
    skos_OrderedCollection
  > = (parameters) => {
    skos_BaseResource._toRdfResource(parameters);
    skos_OrderedCollectionDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<skos_OrderedCollection> = (value) =>
    JSON.stringify([
      skos_BaseResource.$toString(value),
      skos_OrderedCollectionDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_OrderedCollection.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_OrderedCollection.Discriminated> = (parameters) =>
    skos_BaseResource
      .create(parameters)
      .chain((member0) =>
        skos_OrderedCollectionDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "skos_OrderedCollection" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, {
          $toString: skos_OrderedCollection.$toString,
        }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = skos_BaseResource.CreateParameters<$DefaultNamespaceT> &
    skos_OrderedCollectionDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_OrderedCollection.CreateParameters<$DefaultNamespaceT>,
  ) => skos_OrderedCollection.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_OrderedCollection & {
    readonly termType: "skos_OrderedCollection";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_OrderedCollection.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_OrderedCollection";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_OrderedCollection> = (
    value: unknown,
  ): value is skos_OrderedCollection.Discriminated =>
    skos_BaseResource.is(value) && skos_OrderedCollectionDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      skos_BaseResource.schema,
      skos_OrderedCollectionDifferentia.schema,
    ] as const,
    shaclTypes: [
      dataFactory.namedNode(
        "http://www.w3.org/2004/02/skos/core#OrderedCollection",
      ),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_OrderedCollection.Identifier,
    skos_OrderedCollection
  > = $wrap_ToRdfResourceFunction<
    skos_OrderedCollection.Identifier,
    skos_OrderedCollection
  >(skos_OrderedCollection._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_OrderedCollection,
    NamedNode
  > = (value, options) => [
    skos_OrderedCollection.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

type skos_ConceptSchemeDifferentia = {
  readonly $identifier: () => skos_ConceptSchemeDifferentia.Identifier;

  readonly concepts: readonly (NamedNode | skos_Concept.Discriminated)[];

  readonly topConcepts: readonly (NamedNode | skos_Concept.Discriminated)[];

  readonly versionInfo: Maybe<string>;
};

namespace skos_ConceptSchemeDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_ConceptSchemeDifferentia.Identifier,
    skos_ConceptSchemeDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        skos_ConceptSchemeDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      skos_ConceptSchemeDifferentia.schema.properties.concepts.path,
      parameters.object.concepts.flatMap((item) =>
        ((value, _options): NamedNode[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "skos_Concept") {
            return skos_Concept.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            skos_ConceptSchemeDifferentia.schema.properties.concepts.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_ConceptSchemeDifferentia.schema.properties.topConcepts.path,
      parameters.object.topConcepts.flatMap((item) =>
        ((value, _options): NamedNode[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "skos_Concept") {
            return skos_Concept.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            skos_ConceptSchemeDifferentia.schema.properties.topConcepts.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      skos_ConceptSchemeDifferentia.schema.properties.versionInfo.path,
      parameters.object.versionInfo
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<skos_ConceptSchemeDifferentia, "$identifier">
  > = (_skosConceptSchemeDifferentia) =>
    `skos_ConceptSchemeDifferentia(${JSON.stringify(
      skos_ConceptSchemeDifferentia.toStringRecord(
        _skosConceptSchemeDifferentia,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptSchemeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_ConceptSchemeDifferentia.Discriminated> = (
    parameters,
  ) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("skos_ConceptSchemeDifferentia" as const),
      concepts: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | skos_Concept.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | skos_Concept.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.concepts, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_ConceptSchemeDifferentia.schema.properties.concepts.type,
            value,
          ),
        ),
      topConcepts: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | skos_Concept.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | skos_Concept.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.topConcepts, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_ConceptSchemeDifferentia.schema.properties.topConcepts.type,
            value,
          ),
        ),
      versionInfo: $Maybe
        .fromJs($identityFromJsFunction)(parameters.versionInfo, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            skos_ConceptSchemeDifferentia.schema.properties.versionInfo.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: skos_ConceptSchemeDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => skos_ConceptSchemeDifferentia.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly concepts?:
      | NamedNode
      | skos_Concept.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | skos_Concept.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly topConcepts?:
      | NamedNode
      | skos_Concept.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | skos_Concept.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly versionInfo?: string | Maybe<string>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptSchemeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => skos_ConceptSchemeDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_ConceptSchemeDifferentia & {
    readonly termType: "skos_ConceptSchemeDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_ConceptSchemeDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_ConceptSchemeDifferentia";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_ConceptSchemeDifferentia> = (
    value: unknown,
  ): value is skos_ConceptSchemeDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "concepts" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | skos_Concept.Discriminated =>
        $NamedNode.is(value) ||
        skos_Concept.is(value)) satisfies $TypeGuardFunction<
        NamedNode | skos_Concept.Discriminated
      >,
    )(value["concepts"]) &&
    "topConcepts" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | skos_Concept.Discriminated =>
        $NamedNode.is(value) ||
        skos_Concept.is(value)) satisfies $TypeGuardFunction<
        NamedNode | skos_Concept.Discriminated
      >,
    )(value["topConcepts"]) &&
    "versionInfo" in value &&
    $Maybe.is($String.is)(value["versionInfo"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      concepts: {
        kind: "Shacl",
        path: {
          path: dataFactory.namedNode(
            "http://www.w3.org/2004/02/skos/core#inScheme",
          ),
          termType: "InversePath",
        },
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["concepts"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  skos_Concept: {
                    discriminantValues: ["skos_Concept"],
                    type: skos_Concept.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      topConcepts: {
        kind: "Shacl",
        path: {
          path: dataFactory.namedNode(
            "http://www.w3.org/2004/02/skos/core#topConceptOf",
          ),
          termType: "InversePath",
        },
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["topConcepts"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  skos_Concept: {
                    discriminantValues: ["skos_Concept"],
                    type: skos_Concept.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      versionInfo: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2002/07/owl#versionInfo",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode(
        "http://www.w3.org/2004/02/skos/core#ConceptScheme",
      ),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_ConceptSchemeDifferentia.Identifier,
    skos_ConceptSchemeDifferentia
  > = $wrap_ToRdfResourceFunction<
    skos_ConceptSchemeDifferentia.Identifier,
    skos_ConceptSchemeDifferentia
  >(skos_ConceptSchemeDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_ConceptSchemeDifferentia,
    NamedNode
  > = (value, options) => [
    skos_ConceptSchemeDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<skos_ConceptSchemeDifferentia, "$identifier">
  > = (_skosConceptSchemeDifferentia) =>
    $compactRecord({
      $identifier: _skosConceptSchemeDifferentia.$identifier().toString(),
    });
}

export type skos_ConceptScheme = skos_BaseResource &
  skos_ConceptSchemeDifferentia;

export namespace skos_ConceptScheme {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_ConceptScheme.Identifier,
    skos_ConceptScheme
  > = (parameters) => {
    skos_BaseResource._toRdfResource(parameters);
    skos_ConceptSchemeDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<skos_ConceptScheme> = (value) =>
    JSON.stringify([
      skos_BaseResource.$toString(value),
      skos_ConceptSchemeDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptScheme.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_ConceptScheme.Discriminated> = (parameters) =>
    skos_BaseResource
      .create(parameters)
      .chain((member0) =>
        skos_ConceptSchemeDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "skos_ConceptScheme" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: skos_ConceptScheme.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = skos_BaseResource.CreateParameters<$DefaultNamespaceT> &
    skos_ConceptSchemeDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptScheme.CreateParameters<$DefaultNamespaceT>,
  ) => skos_ConceptScheme.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_ConceptScheme & {
    readonly termType: "skos_ConceptScheme";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_ConceptScheme.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_ConceptScheme";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_ConceptScheme> = (
    value: unknown,
  ): value is skos_ConceptScheme.Discriminated =>
    skos_BaseResource.is(value) && skos_ConceptSchemeDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      skos_BaseResource.schema,
      skos_ConceptSchemeDifferentia.schema,
    ] as const,
    shaclTypes: [
      dataFactory.namedNode(
        "http://www.w3.org/2004/02/skos/core#ConceptScheme",
      ),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_ConceptScheme.Identifier,
    skos_ConceptScheme
  > = $wrap_ToRdfResourceFunction<
    skos_ConceptScheme.Identifier,
    skos_ConceptScheme
  >(skos_ConceptScheme._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_ConceptScheme,
    NamedNode
  > = (value, options) => [
    skos_ConceptScheme.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

type skos_ConceptDifferentia = {
  readonly $identifier: () => skos_ConceptDifferentia.Identifier;

  readonly broader: readonly (NamedNode | skos_Concept.Discriminated)[];
};

namespace skos_ConceptDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_ConceptDifferentia.Identifier,
    skos_ConceptDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        skos_ConceptDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      skos_ConceptDifferentia.schema.properties.broader.path,
      parameters.object.broader.flatMap((item) =>
        ((value, _options): NamedNode[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "skos_Concept") {
            return skos_Concept.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_ConceptDifferentia.schema.properties.broader.path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<skos_ConceptDifferentia, "$identifier">
  > = (_skosConceptDifferentia) =>
    `skos_ConceptDifferentia(${JSON.stringify(skos_ConceptDifferentia.toStringRecord(_skosConceptDifferentia))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_ConceptDifferentia.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("skos_ConceptDifferentia" as const),
      broader: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | skos_Concept.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | skos_Concept.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.broader, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_ConceptDifferentia.schema.properties.broader.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: skos_ConceptDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => skos_ConceptDifferentia.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly broader?:
      | NamedNode
      | skos_Concept.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | skos_Concept.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_ConceptDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => skos_ConceptDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_ConceptDifferentia & {
    readonly termType: "skos_ConceptDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_ConceptDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_ConceptDifferentia";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_ConceptDifferentia> = (
    value: unknown,
  ): value is skos_ConceptDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "broader" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | skos_Concept.Discriminated =>
        $NamedNode.is(value) ||
        skos_Concept.is(value)) satisfies $TypeGuardFunction<
        NamedNode | skos_Concept.Discriminated
      >,
    )(value["broader"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      broader: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#broader",
        ),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["broader"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  skos_Concept: {
                    discriminantValues: ["skos_Concept"],
                    type: skos_Concept.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/2004/02/skos/core#Concept"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_ConceptDifferentia.Identifier,
    skos_ConceptDifferentia
  > = $wrap_ToRdfResourceFunction<
    skos_ConceptDifferentia.Identifier,
    skos_ConceptDifferentia
  >(skos_ConceptDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_ConceptDifferentia,
    NamedNode
  > = (value, options) => [
    skos_ConceptDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<skos_ConceptDifferentia, "$identifier">
  > = (_skosConceptDifferentia) =>
    $compactRecord({
      $identifier: _skosConceptDifferentia.$identifier().toString(),
    });
}

export type skos_Concept = skos_BaseResource & skos_ConceptDifferentia;

export namespace skos_Concept {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_Concept.Identifier,
    skos_Concept
  > = (parameters) => {
    skos_BaseResource._toRdfResource(parameters);
    skos_ConceptDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<skos_Concept> = (value) =>
    JSON.stringify([
      skos_BaseResource.$toString(value),
      skos_ConceptDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_Concept.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_Concept.Discriminated> = (parameters) =>
    skos_BaseResource
      .create(parameters)
      .chain((member0) =>
        skos_ConceptDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "skos_Concept" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: skos_Concept.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = skos_BaseResource.CreateParameters<$DefaultNamespaceT> &
    skos_ConceptDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_Concept.CreateParameters<$DefaultNamespaceT>,
  ) => skos_Concept.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_Concept & {
    readonly termType: "skos_Concept";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_Concept.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_Concept";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_Concept> = (
    value: unknown,
  ): value is skos_Concept.Discriminated =>
    skos_BaseResource.is(value) && skos_ConceptDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      skos_BaseResource.schema,
      skos_ConceptDifferentia.schema,
    ] as const,
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/2004/02/skos/core#Concept"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_Concept.Identifier,
    skos_Concept
  > = $wrap_ToRdfResourceFunction<skos_Concept.Identifier, skos_Concept>(
    skos_Concept._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_Concept,
    NamedNode
  > = (value, options) => [
    skos_Concept.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

type skos_CollectionDifferentia = {
  readonly $identifier: () => skos_CollectionDifferentia.Identifier;

  readonly members: readonly NamedNode[];
};

namespace skos_CollectionDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_CollectionDifferentia.Identifier,
    skos_CollectionDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        skos_CollectionDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      skos_CollectionDifferentia.schema.properties.members.path,
      parameters.object.members.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<skos_CollectionDifferentia, "$identifier">
  > = (_skosCollectionDifferentia) =>
    `skos_CollectionDifferentia(${JSON.stringify(
      skos_CollectionDifferentia.toStringRecord(_skosCollectionDifferentia),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_CollectionDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_CollectionDifferentia.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("skos_CollectionDifferentia" as const),
      members: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.members, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_CollectionDifferentia.schema.properties.members.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: skos_CollectionDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => skos_CollectionDifferentia.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly members?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_CollectionDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => skos_CollectionDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_CollectionDifferentia & {
    readonly termType: "skos_CollectionDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_CollectionDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_CollectionDifferentia";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_CollectionDifferentia> = (
    value: unknown,
  ): value is skos_CollectionDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "members" in value &&
    $Array.is($NamedNode.is)(value["members"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      members: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#member",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/2004/02/skos/core#Collection"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_CollectionDifferentia.Identifier,
    skos_CollectionDifferentia
  > = $wrap_ToRdfResourceFunction<
    skos_CollectionDifferentia.Identifier,
    skos_CollectionDifferentia
  >(skos_CollectionDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_CollectionDifferentia,
    NamedNode
  > = (value, options) => [
    skos_CollectionDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<skos_CollectionDifferentia, "$identifier">
  > = (_skosCollectionDifferentia) =>
    $compactRecord({
      $identifier: _skosCollectionDifferentia.$identifier().toString(),
    });
}

export type skos_Collection = skos_BaseResource & skos_CollectionDifferentia;

export namespace skos_Collection {
  export const _toRdfResource: $_ToRdfResourceFunction<
    skos_Collection.Identifier,
    skos_Collection
  > = (parameters) => {
    skos_BaseResource._toRdfResource(parameters);
    skos_CollectionDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<skos_Collection> = (value) =>
    JSON.stringify([
      skos_BaseResource.$toString(value),
      skos_CollectionDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_Collection.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, skos_Collection.Discriminated> = (parameters) =>
    skos_BaseResource
      .create(parameters)
      .chain((member0) =>
        skos_CollectionDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "skos_Collection" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: skos_Collection.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = skos_BaseResource.CreateParameters<$DefaultNamespaceT> &
    skos_CollectionDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: skos_Collection.CreateParameters<$DefaultNamespaceT>,
  ) => skos_Collection.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = skos_Collection & {
    readonly termType: "skos_Collection";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      skos_Collection.is(value) &&
      "termType" in value &&
      value["termType"] === "skos_Collection";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<skos_Collection> = (
    value: unknown,
  ): value is skos_Collection.Discriminated =>
    skos_BaseResource.is(value) && skos_CollectionDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      skos_BaseResource.schema,
      skos_CollectionDifferentia.schema,
    ] as const,
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/2004/02/skos/core#Collection"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    skos_Collection.Identifier,
    skos_Collection
  > = $wrap_ToRdfResourceFunction<skos_Collection.Identifier, skos_Collection>(
    skos_Collection._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    skos_Collection,
    NamedNode
  > = (value, options) => [
    skos_Collection.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

/**
 * Service with operations
 */
export type shaclmate_Service = {
  readonly $identifier: () => shaclmate_Service.Identifier;

  readonly comment: readonly Literal[];

  readonly label: readonly Literal[];

  /**
   * Identifier-safe name of the service
   */
  readonly name: string;

  /**
   * Set of operations associated with the service
   */
  readonly operations: readonly shaclmate_Operation[];
};

export namespace shaclmate_Service {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_Service.Identifier,
    shaclmate_Service
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        shaclmate_Service.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.name.path,
      [$literalFactory.string(parameters.object.name)],
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.operations.path,
      parameters.object.operations.flatMap((item) =>
        shaclmate_Operation.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: shaclmate_Service.schema.properties.operations.path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Omit<shaclmate_Service, "comment" | "operations">
  > = (_shaclmateService) =>
    `shaclmate_Service(${JSON.stringify(shaclmate_Service.toStringRecord(_shaclmateService))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_Service.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_Service.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("shaclmate_Service" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      name: Either.of(parameters.name),
      operations: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.operations, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.operations.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: shaclmate_Service.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => shaclmate_Service.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly name: string;
    readonly operations?: shaclmate_Operation | readonly shaclmate_Operation[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_Service.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_Service.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_Service & {
    readonly termType: "shaclmate_Service";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_Service.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_Service";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_Service> = (
    value: unknown,
  ): value is shaclmate_Service =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "name" in value &&
    $String.is(value["name"]) &&
    "operations" in value &&
    $Array.is(shaclmate_Operation.is)(value["operations"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: { datatype: $xsd_string, kind: "String" } as const,
      } as const,
      operations: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#operation",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_Operation.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://purl.org/shaclmate/ontology#Service"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_Service.Identifier,
    shaclmate_Service
  > = $wrap_ToRdfResourceFunction<
    shaclmate_Service.Identifier,
    shaclmate_Service
  >(shaclmate_Service._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_Service,
    NamedNode
  > = (value, options) => [
    shaclmate_Service.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Omit<shaclmate_Service, "comment" | "operations">
  > = (_shaclmateService) =>
    $compactRecord({
      $identifier: _shaclmateService.$identifier().toString(),
      label:
        _shaclmateService.label.length > 0
          ? `[${_shaclmateService.label.map((item) => item.toString())}]`
          : undefined,
      name: _shaclmateService.name.toString(),
    });
}

export type shaclmate_OperationOutputHttpBindingContentType =
  shaclmate_OperationOutputHttpBindingContentType.Schema["in"][number];

export namespace shaclmate_OperationOutputHttpBindingContentType {
  export const schema = {
    datatype: $xsd_string,
    in: ["application/json"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

/**
 * HTTP binding for an operation output.
 */
export type shaclmate_OperationOutputHttpBinding = {
  /**
   * HTTP result response body content type. If not specified, it's inferred from the request method and content type.
   */
  readonly contentType: Maybe<shaclmate_OperationOutputHttpBindingContentType>;
};

export namespace shaclmate_OperationOutputHttpBinding {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationOutputHttpBinding.Identifier,
    shaclmate_OperationOutputHttpBinding
  > = (parameters) => {
    parameters.resource.add(
      shaclmate_OperationOutputHttpBinding.schema.properties.contentType.path,
      parameters.object.contentType
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<object> = (
    _shaclmateOperationOutputHttpBinding,
  ) =>
    `shaclmate_OperationOutputHttpBinding(${JSON.stringify(
      shaclmate_OperationOutputHttpBinding.toStringRecord(
        _shaclmateOperationOutputHttpBinding,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationOutputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationOutputHttpBinding.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      termType: Right("shaclmate_OperationOutputHttpBinding" as const),
      contentType: $Maybe
        .fromJs($identityFromJsFunction)(parameters.contentType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_OperationOutputHttpBinding.schema.properties.contentType
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: shaclmate_OperationOutputHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly contentType?:
      | shaclmate_OperationOutputHttpBindingContentType
      | Maybe<shaclmate_OperationOutputHttpBindingContentType>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationOutputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationOutputHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationOutputHttpBinding & {
    readonly termType: "shaclmate_OperationOutputHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationOutputHttpBinding.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationOutputHttpBinding";
  }

  export type Identifier = BlankNode;
  export namespace Identifier {
    export const parse = $BlankNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationOutputHttpBinding> = (
    value: unknown,
  ): value is shaclmate_OperationOutputHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "contentType" in value &&
    $Maybe.is(
      ((value): value is shaclmate_OperationOutputHttpBindingContentType =>
        typeof value === "string" &&
        (
          shaclmate_OperationOutputHttpBindingContentType.schema[
            "in"
          ] as readonly string[]
        ).includes(
          value,
        )) satisfies $TypeGuardFunction<shaclmate_OperationOutputHttpBindingContentType>,
    )(value["contentType"]);

  export const schema = {
    kind: "Object",
    properties: {
      contentType: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/contentType"),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationOutputHttpBindingContentType.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationOutputHttpBinding.Identifier,
    shaclmate_OperationOutputHttpBinding
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationOutputHttpBinding.Identifier,
    shaclmate_OperationOutputHttpBinding
  >(shaclmate_OperationOutputHttpBinding._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationOutputHttpBinding,
    BlankNode
  > = (value, options) => [
    shaclmate_OperationOutputHttpBinding.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<object> = (
    _shaclmateOperationOutputHttpBinding,
  ) => $compactRecord({});
}

export type ShaclmateOperationOutputDifferentia = {
  readonly $identifier: () => ShaclmateOperationOutputDifferentia.Identifier;

  /**
   * HTTP binding for the operation output.
   */
  readonly httpBinding: Maybe<shaclmate_OperationOutputHttpBinding>;
};

export namespace ShaclmateOperationOutputDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    ShaclmateOperationOutputDifferentia.Identifier,
    ShaclmateOperationOutputDifferentia
  > = (parameters) => {
    parameters.resource.add(
      ShaclmateOperationOutputDifferentia.schema.properties.httpBinding.path,
      parameters.object.httpBinding.toList().flatMap((value) =>
        shaclmate_OperationOutputHttpBinding.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            ShaclmateOperationOutputDifferentia.schema.properties.httpBinding
              .path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<ShaclmateOperationOutputDifferentia, "$identifier">
  > = (_shaclmateOperationOutputDifferentia) =>
    `ShaclmateOperationOutputDifferentia(${JSON.stringify(
      ShaclmateOperationOutputDifferentia.toStringRecord(
        _shaclmateOperationOutputDifferentia,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationOutputDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, ShaclmateOperationOutputDifferentia.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("ShaclmateOperationOutputDifferentia" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ShaclmateOperationOutputDifferentia.schema.properties.httpBinding
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: ShaclmateOperationOutputDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => ShaclmateOperationOutputDifferentia.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | shaclmate_OperationOutputHttpBinding
      | Maybe<shaclmate_OperationOutputHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationOutputDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => ShaclmateOperationOutputDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = ShaclmateOperationOutputDifferentia & {
    readonly termType: "ShaclmateOperationOutputDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      ShaclmateOperationOutputDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "ShaclmateOperationOutputDifferentia";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<ShaclmateOperationOutputDifferentia> = (
    value: unknown,
  ): value is ShaclmateOperationOutputDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(shaclmate_OperationOutputHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationOutputHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    ShaclmateOperationOutputDifferentia.Identifier,
    ShaclmateOperationOutputDifferentia
  > = $wrap_ToRdfResourceFunction<
    ShaclmateOperationOutputDifferentia.Identifier,
    ShaclmateOperationOutputDifferentia
  >(ShaclmateOperationOutputDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    ShaclmateOperationOutputDifferentia,
    BlankNode | NamedNode
  > = (value, options) => [
    ShaclmateOperationOutputDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<ShaclmateOperationOutputDifferentia, "$identifier">
  > = (_shaclmateOperationOutputDifferentia) =>
    $compactRecord({
      $identifier: _shaclmateOperationOutputDifferentia
        .$identifier()
        .toString(),
    });
}

export type sh_PropertyShapeDifferentia = {
  readonly $identifier: () => sh_PropertyShapeDifferentia.Identifier;

  readonly defaultValue: Maybe<NamedNode | Literal>;

  readonly description: readonly rdfx_LangStringOrString[];

  readonly disjoint: readonly NamedNode[];

  /**
   * Whether to include this property in a toString()-type display, defaults to false
   */
  readonly display: boolean;

  readonly equals: readonly NamedNode[];

  readonly groups: readonly (NamedNode | sh_PropertyGroup.Discriminated)[];

  readonly jsonName: Maybe<string>;

  readonly lessThan: readonly NamedNode[];

  readonly lessThanOrEquals: readonly NamedNode[];

  readonly maxCount: Maybe<bigint>;

  readonly minCount: Maybe<bigint>;

  readonly name: readonly rdfx_LangStringOrString[];

  readonly order: Maybe<number>;

  readonly path: $PropertyPath;

  readonly qualifiedMaxCount: Maybe<bigint>;

  readonly qualifiedMinCount: Maybe<bigint>;

  readonly qualifiedValueShape: Maybe<$Identifier>;

  readonly qualifiedValueShapesDisjoint: Maybe<boolean>;

  readonly resolve: Maybe<$Identifier>;

  readonly uniqueLang: Maybe<boolean>;
};

export namespace sh_PropertyShapeDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_PropertyShapeDifferentia.Identifier,
    sh_PropertyShapeDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        sh_PropertyShapeDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.defaultValue.path,
      parameters.object.defaultValue.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.description.path,
      parameters.object.description.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            sh_PropertyShapeDifferentia.schema.properties.description.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.disjoint.path,
      parameters.object.disjoint.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.display.path,
      $strictEquals(parameters.object.display, false).isLeft()
        ? [$literalFactory.boolean(parameters.object.display, $xsd_boolean)]
        : [],
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.equals.path,
      parameters.object.equals.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.groups.path,
      parameters.object.groups.flatMap((item) =>
        ((value, _options): (NamedNode | BlankNode)[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "sh_PropertyGroup") {
            return sh_PropertyGroup.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            sh_PropertyShapeDifferentia.schema.properties.groups.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.jsonName.path,
      parameters.object.jsonName
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.lessThan.path,
      parameters.object.lessThan.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.lessThanOrEquals.path,
      parameters.object.lessThanOrEquals.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.maxCount.path,
      parameters.object.maxCount
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.minCount.path,
      parameters.object.minCount
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.name.path,
      parameters.object.name.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: sh_PropertyShapeDifferentia.schema.properties.name.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.order.path,
      parameters.object.order
        .toList()
        .flatMap((value) => [$literalFactory.number(value, $xsd_double)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.path.path,
      $PropertyPath.toRdfResourceValues(parameters.object.path, {
        ignoreRdfType: parameters.ignoreRdfType,
        graph: parameters.graph,
        resource: parameters.resource,
        resourceSet: parameters.resourceSet,
        propertyPath: sh_PropertyShapeDifferentia.schema.properties.path.path,
      }),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.qualifiedMaxCount.path,
      parameters.object.qualifiedMaxCount
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.qualifiedMinCount.path,
      parameters.object.qualifiedMinCount
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.qualifiedValueShape.path,
      parameters.object.qualifiedValueShape.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.qualifiedValueShapesDisjoint
        .path,
      parameters.object.qualifiedValueShapesDisjoint
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.resolve.path,
      parameters.object.resolve.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_PropertyShapeDifferentia.schema.properties.uniqueLang.path,
      parameters.object.uniqueLang
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<sh_PropertyShapeDifferentia, "$identifier" | "name" | "path">
  > = (_shPropertyShapeDifferentia) =>
    `sh_PropertyShapeDifferentia(${JSON.stringify(
      sh_PropertyShapeDifferentia.toStringRecord(_shPropertyShapeDifferentia),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: sh_PropertyShapeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_PropertyShapeDifferentia.Discriminated> = (
    parameters,
  ) => {
    type $DefaultNamespaceT = NonNullable<typeof parameters.$defaultNamespace>;
    return $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("sh_PropertyShapeDifferentia" as const),
      defaultValue: $Maybe
        .fromJs($identityFromJsFunction)(parameters.defaultValue, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.defaultValue.type,
            value,
          ),
        ),
      description: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.description, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.description.type,
            value,
          ),
        ),
      disjoint: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.disjoint, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.disjoint.type,
            value,
          ),
        ),
      display: $DefaultValue.fromJs<boolean, boolean, $DefaultNamespaceT>(
        $identityFromJsFunction,
        false,
      )(parameters.display, { defaultNamespace: parameters.$defaultNamespace }),
      equals: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.equals, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.equals.type,
            value,
          ),
        ),
      groups: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | sh_PropertyGroup.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | sh_PropertyGroup.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.groups, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.groups.type,
            value,
          ),
        ),
      jsonName: $Maybe
        .fromJs($identityFromJsFunction)(parameters.jsonName, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.jsonName.type,
            value,
          ),
        ),
      lessThan: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.lessThan, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.lessThan.type,
            value,
          ),
        ),
      lessThanOrEquals: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.lessThanOrEquals, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.lessThanOrEquals.type,
            value,
          ),
        ),
      maxCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.maxCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.maxCount.type,
            value,
          ),
        ),
      minCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.minCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.minCount.type,
            value,
          ),
        ),
      name: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.name, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.name.type,
            value,
          ),
        ),
      order: $Maybe
        .fromJs($identityFromJsFunction)(parameters.order, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.order.type,
            value,
          ),
        ),
      path: Either.of(parameters.path),
      qualifiedMaxCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.qualifiedMaxCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.qualifiedMaxCount
              .type,
            value,
          ),
        ),
      qualifiedMinCount: $Maybe
        .fromJs($BigInt.fromJs)(parameters.qualifiedMinCount, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.qualifiedMinCount
              .type,
            value,
          ),
        ),
      qualifiedValueShape: $Maybe
        .fromJs($Identifier.fromJs)(parameters.qualifiedValueShape, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.qualifiedValueShape
              .type,
            value,
          ),
        ),
      qualifiedValueShapesDisjoint: $Maybe
        .fromJs($identityFromJsFunction)(
          parameters.qualifiedValueShapesDisjoint,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties
              .qualifiedValueShapesDisjoint.type,
            value,
          ),
        ),
      resolve: $Maybe
        .fromJs($Identifier.fromJs)(parameters.resolve, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.resolve.type,
            value,
          ),
        ),
      uniqueLang: $Maybe
        .fromJs($identityFromJsFunction)(parameters.uniqueLang, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_PropertyShapeDifferentia.schema.properties.uniqueLang.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: sh_PropertyShapeDifferentia.$toString,
      }),
    );
  };

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => sh_PropertyShapeDifferentia.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly defaultValue?: (NamedNode | Literal) | Maybe<NamedNode | Literal>;
    readonly description?: string | Literal | readonly (string | Literal)[];
    readonly disjoint?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly display?: boolean;
    readonly equals?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly groups?:
      | NamedNode
      | sh_PropertyGroup.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | sh_PropertyGroup.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly jsonName?: string | Maybe<string>;
    readonly lessThan?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly lessThanOrEquals?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly maxCount?: bigint | number | string | Maybe<bigint>;
    readonly minCount?: bigint | number | string | Maybe<bigint>;
    readonly name?: string | Literal | readonly (string | Literal)[];
    readonly order?: number | Maybe<number>;
    readonly path: $PropertyPath;
    readonly qualifiedMaxCount?: bigint | number | string | Maybe<bigint>;
    readonly qualifiedMinCount?: bigint | number | string | Maybe<bigint>;
    readonly qualifiedValueShape?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly qualifiedValueShapesDisjoint?: boolean | Maybe<boolean>;
    readonly resolve?:
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string)
      | Maybe<$Identifier>;
    readonly uniqueLang?: boolean | Maybe<boolean>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: sh_PropertyShapeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => sh_PropertyShapeDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_PropertyShapeDifferentia & {
    readonly termType: "sh_PropertyShapeDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_PropertyShapeDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_PropertyShapeDifferentia";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_PropertyShapeDifferentia> = (
    value: unknown,
  ): value is sh_PropertyShapeDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "defaultValue" in value &&
    $Maybe.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["defaultValue"]) &&
    "description" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["description"]) &&
    "disjoint" in value &&
    $Array.is($NamedNode.is)(value["disjoint"]) &&
    "display" in value &&
    $Boolean.is(value["display"]) &&
    "equals" in value &&
    $Array.is($NamedNode.is)(value["equals"]) &&
    "groups" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | sh_PropertyGroup.Discriminated =>
        $NamedNode.is(value) ||
        sh_PropertyGroup.is(value)) satisfies $TypeGuardFunction<
        NamedNode | sh_PropertyGroup.Discriminated
      >,
    )(value["groups"]) &&
    "jsonName" in value &&
    $Maybe.is($String.is)(value["jsonName"]) &&
    "lessThan" in value &&
    $Array.is($NamedNode.is)(value["lessThan"]) &&
    "lessThanOrEquals" in value &&
    $Array.is($NamedNode.is)(value["lessThanOrEquals"]) &&
    "maxCount" in value &&
    $Maybe.is($BigInt.is)(value["maxCount"]) &&
    "minCount" in value &&
    $Maybe.is($BigInt.is)(value["minCount"]) &&
    "name" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["name"]) &&
    "order" in value &&
    $Maybe.is($Float.is)(value["order"]) &&
    "path" in value &&
    $PropertyPath.is(value["path"]) &&
    "qualifiedMaxCount" in value &&
    $Maybe.is($BigInt.is)(value["qualifiedMaxCount"]) &&
    "qualifiedMinCount" in value &&
    $Maybe.is($BigInt.is)(value["qualifiedMinCount"]) &&
    "qualifiedValueShape" in value &&
    $Maybe.is($Identifier.is)(value["qualifiedValueShape"]) &&
    "qualifiedValueShapesDisjoint" in value &&
    $Maybe.is($Boolean.is)(value["qualifiedValueShapesDisjoint"]) &&
    "resolve" in value &&
    $Maybe.is($Identifier.is)(value["resolve"]) &&
    "uniqueLang" in value &&
    $Maybe.is($Boolean.is)(value["uniqueLang"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      defaultValue: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#defaultValue"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Option",
        } as const,
      } as const,
      description: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#description"),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      disjoint: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#disjoint"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      display: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#display",
        ),
        type: {
          defaultValue: dataFactory.literal("false", $xsd_boolean),
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "DefaultValue",
        } as const,
      } as const,
      equals: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#equals"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      groups: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#group"),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["groups"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  sh_PropertyGroup: {
                    discriminantValues: ["sh_PropertyGroup"],
                    type: sh_PropertyGroup.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      jsonName: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#jsonName",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      lessThan: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#lessThan"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      lessThanOrEquals: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#lessThanOrEquals",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      maxCount: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxCount"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      minCount: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minCount"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#name"),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      order: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#order"),
        type: {
          itemType: { datatype: $xsd_double, kind: "Float" } as const,
          kind: "Option",
        } as const,
      } as const,
      path: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#path"),
        get type() {
          return $PropertyPath.schema;
        },
      } as const,
      qualifiedMaxCount: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedMaxCount",
        ),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedMinCount: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedMinCount",
        ),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedValueShape: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedValueShape",
        ),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      qualifiedValueShapesDisjoint: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#qualifiedValueShapesDisjoint",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      resolve: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#resolve",
        ),
        type: {
          itemType: { kind: "Identifier" } as const,
          kind: "Option",
        } as const,
      } as const,
      uniqueLang: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#uniqueLang"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/ns/shacl#PropertyShape"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_PropertyShapeDifferentia.Identifier,
    sh_PropertyShapeDifferentia
  > = $wrap_ToRdfResourceFunction<
    sh_PropertyShapeDifferentia.Identifier,
    sh_PropertyShapeDifferentia
  >(sh_PropertyShapeDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_PropertyShapeDifferentia,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_PropertyShapeDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<sh_PropertyShapeDifferentia, "$identifier" | "name" | "path">
  > = (_shPropertyShapeDifferentia) =>
    $compactRecord({
      $identifier: _shPropertyShapeDifferentia.$identifier().toString(),
      name:
        _shPropertyShapeDifferentia.name.length > 0
          ? `[${_shPropertyShapeDifferentia.name.map((item) => rdfx_LangStringOrString.$toString(item))}]`
          : undefined,
      path: $PropertyPath.$toString(_shPropertyShapeDifferentia.path),
    });
}

type sh_BaseShape = {
  readonly $identifier: () => sh_BaseShape.Identifier;

  readonly altLabels: readonly rdfx_LangStringOrString[];

  readonly and: Maybe<readonly (NamedNode | sh_Shape)[]>;

  readonly classes: readonly NamedNode[];

  readonly comment: readonly Literal[];

  readonly datatype: Maybe<NamedNode>;

  readonly deactivated: Maybe<boolean>;

  readonly flags: Maybe<string>;

  readonly hasValues: readonly (NamedNode | Literal)[];

  readonly hiddenLabels: readonly rdfx_LangStringOrString[];

  /**
   * Whether to ignore this shape in code generation, defaults to false
   */
  readonly ignore: boolean;

  readonly in_: Maybe<readonly (NamedNode | Literal)[]>;

  readonly isDefinedBy: Maybe<NamedNode>;

  readonly label: readonly Literal[];

  readonly languageIn: Maybe<readonly string[]>;

  readonly maxExclusive: Maybe<Literal>;

  readonly maxInclusive: Maybe<Literal>;

  readonly maxLength: Maybe<bigint>;

  readonly message: Maybe<string>;

  readonly minExclusive: Maybe<Literal>;

  readonly minInclusive: Maybe<Literal>;

  readonly minLength: Maybe<bigint>;

  readonly mutable: Maybe<boolean>;

  readonly node: Maybe<NamedNode | sh_NodeShape.Discriminated>;

  readonly nodeKind: Maybe<
    NamedNode<
      | "http://www.w3.org/ns/shacl#BlankNode"
      | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
      | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
      | "http://www.w3.org/ns/shacl#IRI"
      | "http://www.w3.org/ns/shacl#IRIOrLiteral"
      | "http://www.w3.org/ns/shacl#Literal"
    >
  >;

  readonly not: readonly (NamedNode | sh_NodeShape.Discriminated)[];

  readonly or: Maybe<readonly (NamedNode | sh_Shape)[]>;

  readonly pattern: Maybe<string>;

  readonly prefLabel: readonly rdfx_LangStringOrString[];

  readonly severity: Maybe<sh_Severity>;

  readonly shaclmateName: Maybe<string>;

  readonly subClassOf: readonly NamedNode[];

  readonly targetClasses: readonly NamedNode[];

  readonly targetNodes: readonly (NamedNode | Literal)[];

  readonly targetObjectsOf: readonly NamedNode[];

  readonly targetSubjectsOf: readonly NamedNode[];

  readonly type: readonly NamedNode[];

  readonly xone: Maybe<readonly (NamedNode | sh_Shape)[]>;
};

namespace sh_BaseShape {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_BaseShape.Identifier,
    sh_BaseShape
  > = (parameters) => {
    parameters.resource.add(
      skos_BaseResource.schema.properties.altLabels.path,
      parameters.object.altLabels.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.altLabels.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.and.path,
      parameters.object.and.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  ((value, _options): (NamedNode | BlankNode)[] => {
                    if (value["termType"] === "NamedNode") {
                      return [value];
                    }
                    if (
                      value["termType"] === "sh_NodeShape" ||
                      value["termType"] === "sh_PropertyShape"
                    ) {
                      return sh_Shape.toRdfResourceValues(value, {
                        graph: _options.graph,
                        propertyPath: _options.propertyPath,
                        resource: _options.resource,
                        resourceSet: _options.resourceSet,
                      });
                    }

                    throw new Error("unable to serialize to RDF");
                  })(item, {
                    graph: parameters.graph,
                    propertyPath: $rdf_first,
                    resource: currentSubListResource,
                    resourceSet: parameters.resourceSet,
                  }),
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.classes.path,
      parameters.object.classes.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.datatype.path,
      parameters.object.datatype.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.deactivated.path,
      parameters.object.deactivated
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.flags.path,
      parameters.object.flags
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.hasValues.path,
      parameters.object.hasValues.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.hiddenLabels.path,
      parameters.object.hiddenLabels.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.hiddenLabels.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.ignore.path,
      $strictEquals(parameters.object.ignore, false).isLeft()
        ? [$literalFactory.boolean(parameters.object.ignore, $xsd_boolean)]
        : [],
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.in_.path,
      parameters.object.in_.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  [item],
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.isDefinedBy.path,
      parameters.object.isDefinedBy.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.languageIn.path,
      parameters.object.languageIn.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  [$literalFactory.string(item)],
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.maxExclusive.path,
      parameters.object.maxExclusive.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.maxInclusive.path,
      parameters.object.maxInclusive.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.maxLength.path,
      parameters.object.maxLength
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.message.path,
      parameters.object.message
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.minExclusive.path,
      parameters.object.minExclusive.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.minInclusive.path,
      parameters.object.minInclusive.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.minLength.path,
      parameters.object.minLength
        .toList()
        .flatMap((value) => [$literalFactory.bigint(value, $xsd_integer)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.mutable.path,
      parameters.object.mutable
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.node.path,
      parameters.object.node.toList().flatMap((value) =>
        ((value, _options): (NamedNode | BlankNode)[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "sh_NodeShape") {
            return sh_NodeShape.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: sh_BaseShape.schema.properties.node.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.nodeKind.path,
      parameters.object.nodeKind.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.not.path,
      parameters.object.not.flatMap((item) =>
        ((value, _options): (NamedNode | BlankNode)[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "sh_NodeShape") {
            return sh_NodeShape.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: sh_BaseShape.schema.properties.not.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.or.path,
      parameters.object.or.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  ((value, _options): (NamedNode | BlankNode)[] => {
                    if (value["termType"] === "NamedNode") {
                      return [value];
                    }
                    if (
                      value["termType"] === "sh_NodeShape" ||
                      value["termType"] === "sh_PropertyShape"
                    ) {
                      return sh_Shape.toRdfResourceValues(value, {
                        graph: _options.graph,
                        propertyPath: _options.propertyPath,
                        resource: _options.resource,
                        resourceSet: _options.resourceSet,
                      });
                    }

                    throw new Error("unable to serialize to RDF");
                  })(item, {
                    graph: parameters.graph,
                    propertyPath: $rdf_first,
                    resource: currentSubListResource,
                    resourceSet: parameters.resourceSet,
                  }),
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.pattern.path,
      parameters.object.pattern
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.prefLabel.path,
      parameters.object.prefLabel.flatMap((item) =>
        rdfx_LangStringOrString.toRdfResourceValues(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: skos_BaseResource.schema.properties.prefLabel.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.severity.path,
      parameters.object.severity.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.shaclmateName.path,
      parameters.object.shaclmateName
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.subClassOf.path,
      parameters.object.subClassOf.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.targetClasses.path,
      parameters.object.targetClasses.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.targetNodes.path,
      parameters.object.targetNodes.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.targetObjectsOf.path,
      parameters.object.targetObjectsOf.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.targetSubjectsOf.path,
      parameters.object.targetSubjectsOf.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.type.path,
      parameters.object.type.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.xone.path,
      parameters.object.xone.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  ((value, _options): (NamedNode | BlankNode)[] => {
                    if (value["termType"] === "NamedNode") {
                      return [value];
                    }
                    if (
                      value["termType"] === "sh_NodeShape" ||
                      value["termType"] === "sh_PropertyShape"
                    ) {
                      return sh_Shape.toRdfResourceValues(value, {
                        graph: _options.graph,
                        propertyPath: _options.propertyPath,
                        resource: _options.resource,
                        resourceSet: _options.resourceSet,
                      });
                    }

                    throw new Error("unable to serialize to RDF");
                  })(item, {
                    graph: parameters.graph,
                    propertyPath: $rdf_first,
                    resource: currentSubListResource,
                    resourceSet: parameters.resourceSet,
                  }),
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<sh_BaseShape, "$identifier" | "label" | "shaclmateName">
  > = (_shBaseShape) =>
    `sh_BaseShape(${JSON.stringify(sh_BaseShape.toStringRecord(_shBaseShape))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_BaseShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_BaseShape.Discriminated> = (parameters = {}) => {
    type $DefaultNamespaceT = NonNullable<typeof parameters.$defaultNamespace>;
    return $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("sh_BaseShape" as const),
      altLabels: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.altLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.altLabels.type,
            value,
          ),
        ),
      and: $Maybe
        .fromJs(
          $List.fromJs(
            <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
              value: NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string),
              options: { defaultNamespace: $DefaultNamespaceT | undefined },
            ): Either<Error, NamedNode | sh_Shape> => {
              switch (typeof value) {
                case "object":
                  return Either.of(value);
                case "string":
                  return $NamedNode.fromJs(value, options);
                default:
                  value satisfies never;
                  throw new Error("should never reach this point");
              }
            },
          ),
        )(parameters.and, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_BaseShape.schema.properties.and.type,
            value,
          ),
        ),
      classes: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.classes, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.classes.type,
            value,
          ),
        ),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      datatype: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.datatype, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.datatype.type,
            value,
          ),
        ),
      deactivated: $Maybe
        .fromJs($identityFromJsFunction)(parameters.deactivated, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.deactivated.type,
            value,
          ),
        ),
      flags: $Maybe
        .fromJs($identityFromJsFunction)(parameters.flags, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.flags.type,
            value,
          ),
        ),
      hasValues: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.hasValues, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.hasValues.type,
            value,
          ),
        ),
      hiddenLabels: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.hiddenLabels, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.hiddenLabels.type,
            value,
          ),
        ),
      ignore: $DefaultValue.fromJs<boolean, boolean, $DefaultNamespaceT>(
        $identityFromJsFunction,
        false,
      )(parameters.ignore, { defaultNamespace: parameters.$defaultNamespace }),
      in_: $Maybe
        .fromJs($List.fromJs($identityFromJsFunction))(parameters.in_, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_BaseShape.schema.properties.in_.type,
            value,
          ),
        ),
      isDefinedBy: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.isDefinedBy, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.isDefinedBy.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      languageIn: $Maybe
        .fromJs($List.fromJs($identityFromJsFunction))(parameters.languageIn, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_BaseShape.schema.properties.languageIn.type,
            value,
          ),
        ),
      maxExclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.maxExclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.maxExclusive.type,
            value,
          ),
        ),
      maxInclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.maxInclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.maxInclusive.type,
            value,
          ),
        ),
      maxLength: $Maybe
        .fromJs($BigInt.fromJs)(parameters.maxLength, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.maxLength.type,
            value,
          ),
        ),
      message: $Maybe
        .fromJs($identityFromJsFunction)(parameters.message, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.message.type,
            value,
          ),
        ),
      minExclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.minExclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.minExclusive.type,
            value,
          ),
        ),
      minInclusive: $Maybe
        .fromJs($Literal.fromJs)(parameters.minInclusive, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.minInclusive.type,
            value,
          ),
        ),
      minLength: $Maybe
        .fromJs($BigInt.fromJs)(parameters.minLength, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.minLength.type,
            value,
          ),
        ),
      mutable: $Maybe
        .fromJs($identityFromJsFunction)(parameters.mutable, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.mutable.type,
            value,
          ),
        ),
      node: $Maybe
        .fromJs(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | sh_NodeShape.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | sh_NodeShape.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.node, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.node.type,
            value,
          ),
        ),
      nodeKind: $Maybe
        .fromJs(
          $ConstNamedNode.fromJs<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >,
        )(parameters.nodeKind, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.nodeKind.type,
            value,
          ),
        ),
      not: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | sh_NodeShape.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | sh_NodeShape.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.not, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.not.type,
            value,
          ),
        ),
      or: $Maybe
        .fromJs(
          $List.fromJs(
            <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
              value: NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string),
              options: { defaultNamespace: $DefaultNamespaceT | undefined },
            ): Either<Error, NamedNode | sh_Shape> => {
              switch (typeof value) {
                case "object":
                  return Either.of(value);
                case "string":
                  return $NamedNode.fromJs(value, options);
                default:
                  value satisfies never;
                  throw new Error("should never reach this point");
              }
            },
          ),
        )(parameters.or, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_BaseShape.schema.properties.or.type,
            value,
          ),
        ),
      pattern: $Maybe
        .fromJs($identityFromJsFunction)(parameters.pattern, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.pattern.type,
            value,
          ),
        ),
      prefLabel: $Set
        .fromJsScalar(rdfx_LangStringOrString.fromJs)(parameters.prefLabel, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.prefLabel.type,
            value,
          ),
        ),
      severity: $Maybe
        .fromJs($ConstNamedNode.fromJs<sh_Severity["value"]>)(
          parameters.severity,
          {
            defaultNamespace: parameters.$defaultNamespace,
          },
        )
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.severity.type,
            value,
          ),
        ),
      shaclmateName: $Maybe
        .fromJs($identityFromJsFunction)(parameters.shaclmateName, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.shaclmateName.type,
            value,
          ),
        ),
      subClassOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.subClassOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.subClassOf.type,
            value,
          ),
        ),
      targetClasses: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetClasses, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.targetClasses.type,
            value,
          ),
        ),
      targetNodes: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.targetNodes, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.targetNodes.type,
            value,
          ),
        ),
      targetObjectsOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetObjectsOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.targetObjectsOf.type,
            value,
          ),
        ),
      targetSubjectsOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.targetSubjectsOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.targetSubjectsOf.type,
            value,
          ),
        ),
      type: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.type, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.type.type,
            value,
          ),
        ),
      xone: $Maybe
        .fromJs(
          $List.fromJs(
            <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
              value: NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string),
              options: { defaultNamespace: $DefaultNamespaceT | undefined },
            ): Either<Error, NamedNode | sh_Shape> => {
              switch (typeof value) {
                case "object":
                  return Either.of(value);
                case "string":
                  return $NamedNode.fromJs(value, options);
                default:
                  value satisfies never;
                  throw new Error("should never reach this point");
              }
            },
          ),
        )(parameters.xone, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_BaseShape.schema.properties.xone.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: sh_BaseShape.$toString }),
    );
  };

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => sh_BaseShape.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly altLabels?: string | Literal | readonly (string | Literal)[];
    readonly and?:
      | readonly (NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string))[]
      | Maybe<readonly (NamedNode | sh_Shape)[]>;
    readonly classes?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly datatype?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly deactivated?: boolean | Maybe<boolean>;
    readonly flags?: string | Maybe<string>;
    readonly hasValues?:
      | (NamedNode | Literal)
      | readonly (NamedNode | Literal)[];
    readonly hiddenLabels?: string | Literal | readonly (string | Literal)[];
    readonly ignore?: boolean;
    readonly in_?:
      | readonly (NamedNode | Literal)[]
      | Maybe<readonly (NamedNode | Literal)[]>;
    readonly isDefinedBy?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly languageIn?: readonly string[] | Maybe<readonly string[]>;
    readonly maxExclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly maxInclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly maxLength?: bigint | number | string | Maybe<bigint>;
    readonly message?: string | Maybe<string>;
    readonly minExclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly minInclusive?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | Maybe<Literal>;
    readonly minLength?: bigint | number | string | Maybe<bigint>;
    readonly mutable?: boolean | Maybe<boolean>;
    readonly node?:
      | NamedNode
      | sh_NodeShape.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | Maybe<NamedNode | sh_NodeShape.Discriminated>;
    readonly nodeKind?:
      | (
          | "http://www.w3.org/ns/shacl#BlankNode"
          | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
          | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
          | "http://www.w3.org/ns/shacl#IRI"
          | "http://www.w3.org/ns/shacl#IRIOrLiteral"
          | "http://www.w3.org/ns/shacl#Literal"
        )
      | NamedNode<
          | "http://www.w3.org/ns/shacl#BlankNode"
          | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
          | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
          | "http://www.w3.org/ns/shacl#IRI"
          | "http://www.w3.org/ns/shacl#IRIOrLiteral"
          | "http://www.w3.org/ns/shacl#Literal"
        >
      | Maybe<
          NamedNode<
            | "http://www.w3.org/ns/shacl#BlankNode"
            | "http://www.w3.org/ns/shacl#BlankNodeOrIRI"
            | "http://www.w3.org/ns/shacl#BlankNodeOrLiteral"
            | "http://www.w3.org/ns/shacl#IRI"
            | "http://www.w3.org/ns/shacl#IRIOrLiteral"
            | "http://www.w3.org/ns/shacl#Literal"
          >
        >;
    readonly not?:
      | NamedNode
      | sh_NodeShape.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | sh_NodeShape.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly or?:
      | readonly (NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string))[]
      | Maybe<readonly (NamedNode | sh_Shape)[]>;
    readonly pattern?: string | Maybe<string>;
    readonly prefLabel?: string | Literal | readonly (string | Literal)[];
    readonly severity?: sh_Severity["value"] | sh_Severity | Maybe<sh_Severity>;
    readonly shaclmateName?: string | Maybe<string>;
    readonly subClassOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly targetClasses?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly targetNodes?:
      | (NamedNode | Literal)
      | readonly (NamedNode | Literal)[];
    readonly targetObjectsOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly targetSubjectsOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly type?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly xone?:
      | readonly (NamedNode | sh_Shape | (keyof $DefaultNamespaceT & string))[]
      | Maybe<readonly (NamedNode | sh_Shape)[]>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_BaseShape.CreateParameters<$DefaultNamespaceT>,
  ) => sh_BaseShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_BaseShape & {
    readonly termType: "sh_BaseShape";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_BaseShape.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_BaseShape";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_BaseShape> = (
    value: unknown,
  ): value is sh_BaseShape =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "altLabels" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["altLabels"]) &&
    "and" in value &&
    $Maybe.is(
      $Array.is(
        ((value: unknown): value is NamedNode | sh_Shape =>
          $NamedNode.is(value) ||
          sh_Shape.is(value)) satisfies $TypeGuardFunction<
          NamedNode | sh_Shape
        >,
      ),
    )(value["and"]) &&
    "classes" in value &&
    $Array.is($NamedNode.is)(value["classes"]) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "datatype" in value &&
    $Maybe.is($NamedNode.is)(value["datatype"]) &&
    "deactivated" in value &&
    $Maybe.is($Boolean.is)(value["deactivated"]) &&
    "flags" in value &&
    $Maybe.is($String.is)(value["flags"]) &&
    "hasValues" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["hasValues"]) &&
    "hiddenLabels" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["hiddenLabels"]) &&
    "ignore" in value &&
    $Boolean.is(value["ignore"]) &&
    "in_" in value &&
    $Maybe.is(
      $Array.is(
        ((value) =>
          $NamedNode.is(value) ||
          $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
      ),
    )(value["in_"]) &&
    "isDefinedBy" in value &&
    $Maybe.is($NamedNode.is)(value["isDefinedBy"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "languageIn" in value &&
    $Maybe.is($Array.is($String.is))(value["languageIn"]) &&
    "maxExclusive" in value &&
    $Maybe.is($Literal.is)(value["maxExclusive"]) &&
    "maxInclusive" in value &&
    $Maybe.is($Literal.is)(value["maxInclusive"]) &&
    "maxLength" in value &&
    $Maybe.is($BigInt.is)(value["maxLength"]) &&
    "message" in value &&
    $Maybe.is($String.is)(value["message"]) &&
    "minExclusive" in value &&
    $Maybe.is($Literal.is)(value["minExclusive"]) &&
    "minInclusive" in value &&
    $Maybe.is($Literal.is)(value["minInclusive"]) &&
    "minLength" in value &&
    $Maybe.is($BigInt.is)(value["minLength"]) &&
    "mutable" in value &&
    $Maybe.is($Boolean.is)(value["mutable"]) &&
    "node" in value &&
    $Maybe.is(
      ((value: unknown): value is NamedNode | sh_NodeShape.Discriminated =>
        $NamedNode.is(value) ||
        sh_NodeShape.is(value)) satisfies $TypeGuardFunction<
        NamedNode | sh_NodeShape.Discriminated
      >,
    )(value["node"]) &&
    "nodeKind" in value &&
    $Maybe.is($NamedNode.is)(value["nodeKind"]) &&
    "not" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | sh_NodeShape.Discriminated =>
        $NamedNode.is(value) ||
        sh_NodeShape.is(value)) satisfies $TypeGuardFunction<
        NamedNode | sh_NodeShape.Discriminated
      >,
    )(value["not"]) &&
    "or" in value &&
    $Maybe.is(
      $Array.is(
        ((value: unknown): value is NamedNode | sh_Shape =>
          $NamedNode.is(value) ||
          sh_Shape.is(value)) satisfies $TypeGuardFunction<
          NamedNode | sh_Shape
        >,
      ),
    )(value["or"]) &&
    "pattern" in value &&
    $Maybe.is($String.is)(value["pattern"]) &&
    "prefLabel" in value &&
    $Array.is(rdfx_LangStringOrString.is)(value["prefLabel"]) &&
    "severity" in value &&
    $Maybe.is($NamedNode.is)(value["severity"]) &&
    "shaclmateName" in value &&
    $Maybe.is($String.is)(value["shaclmateName"]) &&
    "subClassOf" in value &&
    $Array.is($NamedNode.is)(value["subClassOf"]) &&
    "targetClasses" in value &&
    $Array.is($NamedNode.is)(value["targetClasses"]) &&
    "targetNodes" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["targetNodes"]) &&
    "targetObjectsOf" in value &&
    $Array.is($NamedNode.is)(value["targetObjectsOf"]) &&
    "targetSubjectsOf" in value &&
    $Array.is($NamedNode.is)(value["targetSubjectsOf"]) &&
    "type" in value &&
    $Array.is($NamedNode.is)(value["type"]) &&
    "xone" in value &&
    $Maybe.is(
      $Array.is(
        ((value: unknown): value is NamedNode | sh_Shape =>
          $NamedNode.is(value) ||
          sh_Shape.is(value)) satisfies $TypeGuardFunction<
          NamedNode | sh_Shape
        >,
      ),
    )(value["xone"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      altLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#altLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      and: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#and"),
        get type() {
          return {
            get itemType() {
              return {
                get itemType() {
                  return {
                    kind: "DiscriminatedUnion",
                    members: {
                      NamedNode: {
                        discriminantValues: ["NamedNode"],
                        type: { kind: "Iri" } as const,
                      },
                      sh_NodeShape: {
                        discriminantValues: [
                          "sh_NodeShape",
                          "sh_PropertyShape",
                        ],
                        type: sh_Shape.schema,
                      },
                    },
                  } as const;
                },
                kind: "List",
              } as const;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      classes: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#class"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      datatype: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#datatype"),
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      deactivated: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#deactivated"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      flags: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#flags"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      hasValues: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#hasValue"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      hiddenLabels: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#hiddenLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      ignore: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#ignore",
        ),
        type: {
          defaultValue: dataFactory.literal("false", $xsd_boolean),
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "DefaultValue",
        } as const,
      } as const,
      in_: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#in"),
        type: {
          itemType: {
            itemType: {
              kind: "Term",
              types: ["NamedNode", "Literal"],
            } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      isDefinedBy: {
        kind: "Shacl",
        path: $rdfs_isDefinedBy,
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      languageIn: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#languageIn"),
        type: {
          itemType: {
            itemType: { datatype: $xsd_string, kind: "String" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      maxExclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxExclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      maxInclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxInclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      maxLength: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#maxLength"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      message: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#message"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      minExclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minExclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      minInclusive: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minInclusive"),
        type: {
          itemType: { kind: "Literal" } as const,
          kind: "Option",
        } as const,
      } as const,
      minLength: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#minLength"),
        type: {
          itemType: { datatype: $xsd_integer, kind: "BigInt" } as const,
          kind: "Option",
        } as const,
      } as const,
      mutable: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#mutable",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      node: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#node"),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  sh_NodeShape: {
                    discriminantValues: ["sh_NodeShape"],
                    type: sh_NodeShape.schema,
                  },
                },
              } as const;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      nodeKind: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#nodeKind"),
        type: {
          itemType: {
            in: [
              dataFactory.namedNode("http://www.w3.org/ns/shacl#BlankNode"),
              dataFactory.namedNode(
                "http://www.w3.org/ns/shacl#BlankNodeOrIRI",
              ),
              dataFactory.namedNode(
                "http://www.w3.org/ns/shacl#BlankNodeOrLiteral",
              ),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#IRI"),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#IRIOrLiteral"),
              dataFactory.namedNode("http://www.w3.org/ns/shacl#Literal"),
            ] as const,
            kind: "Iri",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      not: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#not"),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  sh_NodeShape: {
                    discriminantValues: ["sh_NodeShape"],
                    type: sh_NodeShape.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      or: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#or"),
        get type() {
          return {
            get itemType() {
              return {
                get itemType() {
                  return {
                    kind: "DiscriminatedUnion",
                    members: {
                      NamedNode: {
                        discriminantValues: ["NamedNode"],
                        type: { kind: "Iri" } as const,
                      },
                      sh_NodeShape: {
                        discriminantValues: [
                          "sh_NodeShape",
                          "sh_PropertyShape",
                        ],
                        type: sh_Shape.schema,
                      },
                    },
                  } as const;
                },
                kind: "List",
              } as const;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      pattern: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#pattern"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      prefLabel: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/2004/02/skos/core#prefLabel",
        ),
        get type() {
          return {
            get itemType() {
              return rdfx_LangStringOrString.schema;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      severity: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#severity"),
        get type() {
          return {
            get itemType() {
              return sh_Severity.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      shaclmateName: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      subClassOf: {
        kind: "Shacl",
        path: $rdfs_subClassOf,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      targetClasses: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#targetClass"),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      targetNodes: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#targetNode"),
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      targetObjectsOf: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#targetObjectsOf",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      targetSubjectsOf: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#targetSubjectsOf",
        ),
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      type: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      xone: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#xone"),
        get type() {
          return {
            get itemType() {
              return {
                get itemType() {
                  return {
                    kind: "DiscriminatedUnion",
                    members: {
                      NamedNode: {
                        discriminantValues: ["NamedNode"],
                        type: { kind: "Iri" } as const,
                      },
                      sh_NodeShape: {
                        discriminantValues: [
                          "sh_NodeShape",
                          "sh_PropertyShape",
                        ],
                        type: sh_Shape.schema,
                      },
                    },
                  } as const;
                },
                kind: "List",
              } as const;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_BaseShape.Identifier,
    sh_BaseShape
  > = $wrap_ToRdfResourceFunction<sh_BaseShape.Identifier, sh_BaseShape>(
    sh_BaseShape._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_BaseShape,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_BaseShape.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<sh_BaseShape, "$identifier" | "label" | "shaclmateName">
  > = (_shBaseShape) =>
    $compactRecord({
      $identifier: _shBaseShape.$identifier().toString(),
      label:
        _shBaseShape.label.length > 0
          ? `[${_shBaseShape.label.map((item) => item.toString())}]`
          : undefined,
      shaclmateName: _shBaseShape.shaclmateName
        .map((item) => item.toString())
        .extract(),
    });
}

export type sh_PropertyShape = sh_BaseShape & sh_PropertyShapeDifferentia;

export namespace sh_PropertyShape {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_PropertyShape.Identifier,
    sh_PropertyShape
  > = (parameters) => {
    sh_BaseShape._toRdfResource(parameters);
    sh_PropertyShapeDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<sh_PropertyShape> = (value) =>
    JSON.stringify([
      sh_BaseShape.$toString(value),
      sh_PropertyShapeDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: sh_PropertyShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_PropertyShape.Discriminated> = (parameters) =>
    sh_BaseShape
      .create(parameters)
      .chain((member0) =>
        sh_PropertyShapeDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "sh_PropertyShape" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: sh_PropertyShape.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = sh_BaseShape.CreateParameters<$DefaultNamespaceT> &
    sh_PropertyShapeDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: sh_PropertyShape.CreateParameters<$DefaultNamespaceT>,
  ) => sh_PropertyShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_PropertyShape & {
    readonly termType: "sh_PropertyShape";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_PropertyShape.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_PropertyShape";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_PropertyShape> = (
    value: unknown,
  ): value is sh_PropertyShape.Discriminated =>
    sh_BaseShape.is(value) && sh_PropertyShapeDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [sh_BaseShape.schema, sh_PropertyShapeDifferentia.schema] as const,
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/ns/shacl#PropertyShape"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_PropertyShape.Identifier,
    sh_PropertyShape
  > = $wrap_ToRdfResourceFunction<
    sh_PropertyShape.Identifier,
    sh_PropertyShape
  >(sh_PropertyShape._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_PropertyShape,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_PropertyShape.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

/**
 * Result associated with an operation.
 */
export type shaclmate_OperationOutput = sh_PropertyShape &
  ShaclmateOperationOutputDifferentia;

export namespace shaclmate_OperationOutput {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationOutput.Identifier,
    shaclmate_OperationOutput
  > = (parameters) => {
    sh_PropertyShape._toRdfResource(parameters);
    ShaclmateOperationOutputDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<shaclmate_OperationOutput> = (
    value,
  ) =>
    JSON.stringify([
      sh_PropertyShape.$toString(value),
      ShaclmateOperationOutputDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationOutput.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationOutput.Discriminated> = (parameters) =>
    sh_PropertyShape
      .create(parameters)
      .chain((member0) =>
        ShaclmateOperationOutputDifferentia.create(parameters).map(
          (member1) => ({
            ...member0,
            ...member1,
            termType: "shaclmate_OperationOutput" as const,
          }),
        ),
      )
      .map((object) =>
        $monkeyPatchObject(object, {
          $toString: shaclmate_OperationOutput.$toString,
        }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = sh_PropertyShape.CreateParameters<$DefaultNamespaceT> &
    ShaclmateOperationOutputDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationOutput.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationOutput.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationOutput & {
    readonly termType: "shaclmate_OperationOutput";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationOutput.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationOutput";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationOutput> = (
    value: unknown,
  ): value is shaclmate_OperationOutput.Discriminated =>
    sh_PropertyShape.is(value) && ShaclmateOperationOutputDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      sh_PropertyShape.schema,
      ShaclmateOperationOutputDifferentia.schema,
    ] as const,
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/ns/shacl#PropertyShape"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationOutput.Identifier,
    shaclmate_OperationOutput
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationOutput.Identifier,
    shaclmate_OperationOutput
  >(shaclmate_OperationOutput._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationOutput,
    BlankNode | NamedNode
  > = (value, options) => [
    shaclmate_OperationOutput.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

export type shaclmate_OperationInputHttpBindingContentType =
  shaclmate_OperationInputHttpBindingContentType.Schema["in"][number];

export namespace shaclmate_OperationInputHttpBindingContentType {
  export const schema = {
    datatype: $xsd_string,
    in: ["application/json"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

/**
 * HTTP binding for an operation input.
 */
export type shaclmate_OperationInputHttpBinding = {
  /**
   * HTTP request body content type. This should be specified if the operation has parameters that are not bound to its request URI template. If it's not specified it defaults to JSON.
   */
  readonly contentType: Maybe<shaclmate_OperationInputHttpBindingContentType>;
};

export namespace shaclmate_OperationInputHttpBinding {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationInputHttpBinding.Identifier,
    shaclmate_OperationInputHttpBinding
  > = (parameters) => {
    parameters.resource.add(
      shaclmate_OperationInputHttpBinding.schema.properties.contentType.path,
      parameters.object.contentType
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<object> = (
    _shaclmateOperationInputHttpBinding,
  ) =>
    `shaclmate_OperationInputHttpBinding(${JSON.stringify(
      shaclmate_OperationInputHttpBinding.toStringRecord(
        _shaclmateOperationInputHttpBinding,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationInputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationInputHttpBinding.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      termType: Right("shaclmate_OperationInputHttpBinding" as const),
      contentType: $Maybe
        .fromJs($identityFromJsFunction)(parameters.contentType, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_OperationInputHttpBinding.schema.properties.contentType
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: shaclmate_OperationInputHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly contentType?:
      | shaclmate_OperationInputHttpBindingContentType
      | Maybe<shaclmate_OperationInputHttpBindingContentType>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationInputHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationInputHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationInputHttpBinding & {
    readonly termType: "shaclmate_OperationInputHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationInputHttpBinding.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationInputHttpBinding";
  }

  export type Identifier = BlankNode;
  export namespace Identifier {
    export const parse = $BlankNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationInputHttpBinding> = (
    value: unknown,
  ): value is shaclmate_OperationInputHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "contentType" in value &&
    $Maybe.is(
      ((value): value is shaclmate_OperationInputHttpBindingContentType =>
        typeof value === "string" &&
        (
          shaclmate_OperationInputHttpBindingContentType.schema[
            "in"
          ] as readonly string[]
        ).includes(
          value,
        )) satisfies $TypeGuardFunction<shaclmate_OperationInputHttpBindingContentType>,
    )(value["contentType"]);

  export const schema = {
    kind: "Object",
    properties: {
      contentType: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/encodingType"),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationInputHttpBindingContentType.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationInputHttpBinding.Identifier,
    shaclmate_OperationInputHttpBinding
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationInputHttpBinding.Identifier,
    shaclmate_OperationInputHttpBinding
  >(shaclmate_OperationInputHttpBinding._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationInputHttpBinding,
    BlankNode
  > = (value, options) => [
    shaclmate_OperationInputHttpBinding.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<object> = (
    _shaclmateOperationInputHttpBinding,
  ) => $compactRecord({});
}

export type ShaclmateOperationInputDifferentia = {
  readonly $identifier: () => ShaclmateOperationInputDifferentia.Identifier;

  /**
   * HTTP binding for the operation input.
   */
  readonly httpBinding: Maybe<shaclmate_OperationInputHttpBinding>;
};

export namespace ShaclmateOperationInputDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    ShaclmateOperationInputDifferentia.Identifier,
    ShaclmateOperationInputDifferentia
  > = (parameters) => {
    parameters.resource.add(
      ShaclmateOperationInputDifferentia.schema.properties.httpBinding.path,
      parameters.object.httpBinding.toList().flatMap((value) =>
        shaclmate_OperationInputHttpBinding.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            ShaclmateOperationInputDifferentia.schema.properties.httpBinding
              .path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<ShaclmateOperationInputDifferentia, "$identifier">
  > = (_shaclmateOperationInputDifferentia) =>
    `ShaclmateOperationInputDifferentia(${JSON.stringify(
      ShaclmateOperationInputDifferentia.toStringRecord(
        _shaclmateOperationInputDifferentia,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationInputDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, ShaclmateOperationInputDifferentia.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("ShaclmateOperationInputDifferentia" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ShaclmateOperationInputDifferentia.schema.properties.httpBinding
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: ShaclmateOperationInputDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => ShaclmateOperationInputDifferentia.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | shaclmate_OperationInputHttpBinding
      | Maybe<shaclmate_OperationInputHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationInputDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => ShaclmateOperationInputDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = ShaclmateOperationInputDifferentia & {
    readonly termType: "ShaclmateOperationInputDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      ShaclmateOperationInputDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "ShaclmateOperationInputDifferentia";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<ShaclmateOperationInputDifferentia> = (
    value: unknown,
  ): value is ShaclmateOperationInputDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(shaclmate_OperationInputHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationInputHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    ShaclmateOperationInputDifferentia.Identifier,
    ShaclmateOperationInputDifferentia
  > = $wrap_ToRdfResourceFunction<
    ShaclmateOperationInputDifferentia.Identifier,
    ShaclmateOperationInputDifferentia
  >(ShaclmateOperationInputDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    ShaclmateOperationInputDifferentia,
    BlankNode | NamedNode
  > = (value, options) => [
    ShaclmateOperationInputDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<ShaclmateOperationInputDifferentia, "$identifier">
  > = (_shaclmateOperationInputDifferentia) =>
    $compactRecord({
      $identifier: _shaclmateOperationInputDifferentia.$identifier().toString(),
    });
}

export type sh_NodeShapeDifferentia = {
  readonly $identifier: () => sh_NodeShapeDifferentia.Identifier;

  readonly closed: Maybe<boolean>;

  readonly discriminantValue: Maybe<string>;

  readonly extern: Maybe<boolean>;

  readonly ignoredProperties: Maybe<readonly NamedNode[]>;

  readonly properties: readonly (NamedNode | sh_PropertyShape.Discriminated)[];

  readonly tsImports: readonly string[];
};

export namespace sh_NodeShapeDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_NodeShapeDifferentia.Identifier,
    sh_NodeShapeDifferentia
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        sh_NodeShapeDifferentia.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.closed.path,
      parameters.object.closed
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.discriminantValue.path,
      parameters.object.discriminantValue
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.extern.path,
      parameters.object.extern
        .toList()
        .flatMap((value) => [$literalFactory.boolean(value, $xsd_boolean)]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.ignoredProperties.path,
      parameters.object.ignoredProperties.toList().flatMap((value) => [
        value.length > 0
          ? value.reduce(
              (
                { currentSubListResource, listResource },
                item,
                itemIndex,
                list,
              ) => {
                if (itemIndex === 0) {
                  currentSubListResource = listResource;
                } else {
                  const newSubListResource = parameters.resourceSet.resource(
                    (() => dataFactory.blankNode())(),
                  );
                  currentSubListResource!.add(
                    $rdf_rest,
                    newSubListResource.identifier,
                    parameters.graph,
                  );
                  currentSubListResource = newSubListResource;
                }

                currentSubListResource.add(
                  $rdf_first,
                  [item],
                  parameters.graph,
                );

                if (itemIndex + 1 === list.length) {
                  currentSubListResource.add(
                    $rdf_rest,
                    $rdf_nil,
                    parameters.graph,
                  );
                }

                return { currentSubListResource, listResource };
              },
              {
                currentSubListResource: null,
                listResource: parameters.resourceSet.resource(
                  (() => dataFactory.blankNode())(),
                ),
              } as {
                currentSubListResource: Resource<BlankNode> | null;
                listResource: Resource<BlankNode>;
              },
            ).listResource.identifier
          : $rdf_nil,
      ]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.properties.path,
      parameters.object.properties.flatMap((item) =>
        ((value, _options): (NamedNode | BlankNode)[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "sh_PropertyShape") {
            return sh_PropertyShape.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            sh_NodeShapeDifferentia.schema.properties.properties.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      sh_NodeShapeDifferentia.schema.properties.tsImports.path,
      parameters.object.tsImports.flatMap((item) => [
        $literalFactory.string(item),
      ]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<sh_NodeShapeDifferentia, "$identifier">
  > = (_shNodeShapeDifferentia) =>
    `sh_NodeShapeDifferentia(${JSON.stringify(sh_NodeShapeDifferentia.toStringRecord(_shNodeShapeDifferentia))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_NodeShapeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_NodeShapeDifferentia.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("sh_NodeShapeDifferentia" as const),
      closed: $Maybe
        .fromJs($identityFromJsFunction)(parameters.closed, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_NodeShapeDifferentia.schema.properties.closed.type,
            value,
          ),
        ),
      discriminantValue: $Maybe
        .fromJs($identityFromJsFunction)(parameters.discriminantValue, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_NodeShapeDifferentia.schema.properties.discriminantValue.type,
            value,
          ),
        ),
      extern: $Maybe
        .fromJs($identityFromJsFunction)(parameters.extern, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_NodeShapeDifferentia.schema.properties.extern.type,
            value,
          ),
        ),
      ignoredProperties: $Maybe
        .fromJs($List.fromJs($NamedNode.fromJs))(parameters.ignoredProperties, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($Array.validate($identityValidationFunction))(
            sh_NodeShapeDifferentia.schema.properties.ignoredProperties.type,
            value,
          ),
        ),
      properties: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | sh_PropertyShape.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<Error, NamedNode | sh_PropertyShape.Discriminated> => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.properties, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_NodeShapeDifferentia.schema.properties.properties.type,
            value,
          ),
        ),
      tsImports: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.tsImports, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_NodeShapeDifferentia.schema.properties.tsImports.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: sh_NodeShapeDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => sh_NodeShapeDifferentia.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly closed?: boolean | Maybe<boolean>;
    readonly discriminantValue?: string | Maybe<string>;
    readonly extern?: boolean | Maybe<boolean>;
    readonly ignoredProperties?:
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[]
      | Maybe<readonly NamedNode[]>;
    readonly properties?:
      | NamedNode
      | sh_PropertyShape.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | sh_PropertyShape.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly tsImports?: string | readonly string[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_NodeShapeDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => sh_NodeShapeDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_NodeShapeDifferentia & {
    readonly termType: "sh_NodeShapeDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_NodeShapeDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_NodeShapeDifferentia";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_NodeShapeDifferentia> = (
    value: unknown,
  ): value is sh_NodeShapeDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "closed" in value &&
    $Maybe.is($Boolean.is)(value["closed"]) &&
    "discriminantValue" in value &&
    $Maybe.is($String.is)(value["discriminantValue"]) &&
    "extern" in value &&
    $Maybe.is($Boolean.is)(value["extern"]) &&
    "ignoredProperties" in value &&
    $Maybe.is($Array.is($NamedNode.is))(value["ignoredProperties"]) &&
    "properties" in value &&
    $Array.is(
      ((value: unknown): value is NamedNode | sh_PropertyShape.Discriminated =>
        $NamedNode.is(value) ||
        sh_PropertyShape.is(value)) satisfies $TypeGuardFunction<
        NamedNode | sh_PropertyShape.Discriminated
      >,
    )(value["properties"]) &&
    "tsImports" in value &&
    $Array.is($String.is)(value["tsImports"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      closed: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#closed"),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      discriminantValue: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#discriminantValue",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Option",
        } as const,
      } as const,
      extern: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#extern",
        ),
        type: {
          itemType: { datatype: $xsd_boolean, kind: "Boolean" } as const,
          kind: "Option",
        } as const,
      } as const,
      ignoredProperties: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://www.w3.org/ns/shacl#ignoredProperties",
        ),
        type: {
          itemType: {
            itemType: { kind: "Iri" } as const,
            kind: "List",
          } as const,
          kind: "Option",
        } as const,
      } as const,
      properties: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://www.w3.org/ns/shacl#property"),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["properties"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  sh_PropertyShape: {
                    discriminantValues: ["sh_PropertyShape"],
                    type: sh_PropertyShape.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      tsImports: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#tsImport",
        ),
        type: {
          itemType: { datatype: $xsd_string, kind: "String" } as const,
          kind: "Set",
        } as const,
      } as const,
    },
    shaclTypes: [dataFactory.namedNode("http://www.w3.org/ns/shacl#NodeShape")],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_NodeShapeDifferentia.Identifier,
    sh_NodeShapeDifferentia
  > = $wrap_ToRdfResourceFunction<
    sh_NodeShapeDifferentia.Identifier,
    sh_NodeShapeDifferentia
  >(sh_NodeShapeDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_NodeShapeDifferentia,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_NodeShapeDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<sh_NodeShapeDifferentia, "$identifier">
  > = (_shNodeShapeDifferentia) =>
    $compactRecord({
      $identifier: _shNodeShapeDifferentia.$identifier().toString(),
    });
}

export type sh_NodeShape = sh_BaseShape & sh_NodeShapeDifferentia;

export namespace sh_NodeShape {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_NodeShape.Identifier,
    sh_NodeShape
  > = (parameters) => {
    sh_BaseShape._toRdfResource(parameters);
    sh_NodeShapeDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<sh_NodeShape> = (value) =>
    JSON.stringify([
      sh_BaseShape.$toString(value),
      sh_NodeShapeDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_NodeShape.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_NodeShape.Discriminated> = (parameters) =>
    sh_BaseShape
      .create(parameters)
      .chain((member0) =>
        sh_NodeShapeDifferentia.create(parameters).map((member1) => ({
          ...member0,
          ...member1,
          termType: "sh_NodeShape" as const,
        })),
      )
      .map((object) =>
        $monkeyPatchObject(object, { $toString: sh_NodeShape.$toString }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = sh_BaseShape.CreateParameters<$DefaultNamespaceT> &
    sh_NodeShapeDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_NodeShape.CreateParameters<$DefaultNamespaceT>,
  ) => sh_NodeShape.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_NodeShape & {
    readonly termType: "sh_NodeShape";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_NodeShape.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_NodeShape";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_NodeShape> = (
    value: unknown,
  ): value is sh_NodeShape.Discriminated =>
    sh_BaseShape.is(value) && sh_NodeShapeDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [sh_BaseShape.schema, sh_NodeShapeDifferentia.schema] as const,
    shaclTypes: [dataFactory.namedNode("http://www.w3.org/ns/shacl#NodeShape")],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_NodeShape.Identifier,
    sh_NodeShape
  > = $wrap_ToRdfResourceFunction<sh_NodeShape.Identifier, sh_NodeShape>(
    sh_NodeShape._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_NodeShape,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_NodeShape.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

/**
 * Parameter associated with an operation.
 */
export type shaclmate_OperationInput = sh_NodeShape &
  ShaclmateOperationInputDifferentia;

export namespace shaclmate_OperationInput {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationInput.Identifier,
    shaclmate_OperationInput
  > = (parameters) => {
    sh_NodeShape._toRdfResource(parameters);
    ShaclmateOperationInputDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<shaclmate_OperationInput> = (
    value,
  ) =>
    JSON.stringify([
      sh_NodeShape.$toString(value),
      ShaclmateOperationInputDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationInput.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationInput.Discriminated> = (parameters) =>
    sh_NodeShape
      .create(parameters)
      .chain((member0) =>
        ShaclmateOperationInputDifferentia.create(parameters).map(
          (member1) => ({
            ...member0,
            ...member1,
            termType: "shaclmate_OperationInput" as const,
          }),
        ),
      )
      .map((object) =>
        $monkeyPatchObject(object, {
          $toString: shaclmate_OperationInput.$toString,
        }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = sh_NodeShape.CreateParameters<$DefaultNamespaceT> &
    ShaclmateOperationInputDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationInput.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationInput.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationInput & {
    readonly termType: "shaclmate_OperationInput";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationInput.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationInput";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationInput> = (
    value: unknown,
  ): value is shaclmate_OperationInput.Discriminated =>
    sh_NodeShape.is(value) && ShaclmateOperationInputDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      sh_NodeShape.schema,
      ShaclmateOperationInputDifferentia.schema,
    ] as const,
    shaclTypes: [dataFactory.namedNode("http://www.w3.org/ns/shacl#NodeShape")],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationInput.Identifier,
    shaclmate_OperationInput
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationInput.Identifier,
    shaclmate_OperationInput
  >(shaclmate_OperationInput._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationInput,
    BlankNode | NamedNode
  > = (value, options) => [
    shaclmate_OperationInput.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

/**
 * HTTP binding for an operation.
 */
export type shaclmate_OperationHttpBinding = {
  /**
   * HTTP request body method. If this is not specified, it's inferred from the existence of path, query, and/or body parameters.
   */
  readonly method: Maybe<HttpMethod>;

  /**
   * HTTP result response status code. If not specified, it defaults to 200 if there is a result, 204 if not.
   */
  readonly statusCode: Maybe<HttpSuccessStatusCode>;

  /**
   * RFC 6570 URI template for the HTTP request. Variables in the template must correspond to properties of the parameter. Any other properties of the parameter are serialized into the HTTP requets body following the given/inferred content type.
   */
  readonly urlTemplate: string;
};

export namespace shaclmate_OperationHttpBinding {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationHttpBinding.Identifier,
    shaclmate_OperationHttpBinding
  > = (parameters) => {
    parameters.resource.add(
      shaclmate_OperationHttpBinding.schema.properties.method.path,
      parameters.object.method
        .toList()
        .flatMap((value) => [$literalFactory.string(value)]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_OperationHttpBinding.schema.properties.statusCode.path,
      parameters.object.statusCode
        .toList()
        .flatMap((value) => [$literalFactory.number(value, $xsd_int)]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_OperationHttpBinding.schema.properties.urlTemplate.path,
      [$literalFactory.string(parameters.object.urlTemplate)],
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<object> = (
    _shaclmateOperationHttpBinding,
  ) =>
    `shaclmate_OperationHttpBinding(${JSON.stringify(
      shaclmate_OperationHttpBinding.toStringRecord(
        _shaclmateOperationHttpBinding,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationHttpBinding.Discriminated> = (
    parameters,
  ) =>
    $sequenceRecord({
      termType: Right("shaclmate_OperationHttpBinding" as const),
      method: $Maybe
        .fromJs($identityFromJsFunction)(parameters.method, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_OperationHttpBinding.schema.properties.method.type,
            value,
          ),
        ),
      statusCode: $Maybe
        .fromJs($identityFromJsFunction)(parameters.statusCode, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_OperationHttpBinding.schema.properties.statusCode.type,
            value,
          ),
        ),
      urlTemplate: Either.of(parameters.urlTemplate),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: shaclmate_OperationHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly method?: HttpMethod | Maybe<HttpMethod>;
    readonly statusCode?: HttpSuccessStatusCode | Maybe<HttpSuccessStatusCode>;
    readonly urlTemplate: string;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationHttpBinding & {
    readonly termType: "shaclmate_OperationHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationHttpBinding.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationHttpBinding";
  }

  export type Identifier = BlankNode;
  export namespace Identifier {
    export const parse = $BlankNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationHttpBinding> = (
    value: unknown,
  ): value is shaclmate_OperationHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "method" in value &&
    $Maybe.is(
      ((value): value is HttpMethod =>
        typeof value === "string" &&
        (HttpMethod.schema["in"] as readonly string[]).includes(
          value,
        )) satisfies $TypeGuardFunction<HttpMethod>,
    )(value["method"]) &&
    "statusCode" in value &&
    $Maybe.is(
      ((value): value is HttpSuccessStatusCode =>
        typeof value === "number" &&
        (HttpSuccessStatusCode.schema["in"] as readonly number[]).includes(
          value,
        )) satisfies $TypeGuardFunction<HttpSuccessStatusCode>,
    )(value["statusCode"]) &&
    "urlTemplate" in value &&
    $String.is(value["urlTemplate"]);

  export const schema = {
    kind: "Object",
    properties: {
      method: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/httpMethod"),
        get type() {
          return {
            get itemType() {
              return HttpMethod.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      statusCode: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpStatusCode",
        ),
        get type() {
          return {
            get itemType() {
              return HttpSuccessStatusCode.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      urlTemplate: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://schema.org/urlTemplate"),
        type: { datatype: $xsd_string, kind: "String" } as const,
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationHttpBinding.Identifier,
    shaclmate_OperationHttpBinding
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationHttpBinding.Identifier,
    shaclmate_OperationHttpBinding
  >(shaclmate_OperationHttpBinding._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationHttpBinding,
    BlankNode
  > = (value, options) => [
    shaclmate_OperationHttpBinding.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<object> = (
    _shaclmateOperationHttpBinding,
  ) => $compactRecord({});
}

/**
 * HTTP binding for an operation error.
 */
export type shaclmate_OperationErrorHttpBinding = {
  /**
   * HTTP client/server error code for the bound error.
   */
  readonly statusCode: HttpErrorStatusCode;
};

export namespace shaclmate_OperationErrorHttpBinding {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationErrorHttpBinding.Identifier,
    shaclmate_OperationErrorHttpBinding
  > = (parameters) => {
    parameters.resource.add(
      shaclmate_OperationErrorHttpBinding.schema.properties.statusCode.path,
      [$literalFactory.number(parameters.object.statusCode, $xsd_int)],
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<object> = (
    _shaclmateOperationErrorHttpBinding,
  ) =>
    `shaclmate_OperationErrorHttpBinding(${JSON.stringify(
      shaclmate_OperationErrorHttpBinding.toStringRecord(
        _shaclmateOperationErrorHttpBinding,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationErrorHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationErrorHttpBinding.Discriminated> = (
    parameters,
  ) =>
    $sequenceRecord({
      termType: Right("shaclmate_OperationErrorHttpBinding" as const),
      statusCode: Either.of(parameters.statusCode),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: shaclmate_OperationErrorHttpBinding.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly statusCode: HttpErrorStatusCode;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_OperationErrorHttpBinding.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationErrorHttpBinding.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationErrorHttpBinding & {
    readonly termType: "shaclmate_OperationErrorHttpBinding";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationErrorHttpBinding.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationErrorHttpBinding";
  }

  export type Identifier = BlankNode;
  export namespace Identifier {
    export const parse = $BlankNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationErrorHttpBinding> = (
    value: unknown,
  ): value is shaclmate_OperationErrorHttpBinding =>
    typeof value === "object" &&
    value !== null &&
    "statusCode" in value &&
    ((value): value is HttpErrorStatusCode =>
      typeof value === "number" &&
      (HttpErrorStatusCode.schema["in"] as readonly number[]).includes(value))(
      value["statusCode"],
    );

  export const schema = {
    kind: "Object",
    properties: {
      statusCode: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpStatusCode",
        ),
        get type() {
          return HttpErrorStatusCode.schema;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationErrorHttpBinding.Identifier,
    shaclmate_OperationErrorHttpBinding
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationErrorHttpBinding.Identifier,
    shaclmate_OperationErrorHttpBinding
  >(shaclmate_OperationErrorHttpBinding._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationErrorHttpBinding,
    BlankNode
  > = (value, options) => [
    shaclmate_OperationErrorHttpBinding.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<object> = (
    _shaclmateOperationErrorHttpBinding,
  ) => $compactRecord({});
}

export type ShaclmateOperationErrorDifferentia = {
  readonly $identifier: () => ShaclmateOperationErrorDifferentia.Identifier;

  /**
   * HTTP binding for the operation error.
   */
  readonly httpBinding: Maybe<shaclmate_OperationErrorHttpBinding>;
};

export namespace ShaclmateOperationErrorDifferentia {
  export const _toRdfResource: $_ToRdfResourceFunction<
    ShaclmateOperationErrorDifferentia.Identifier,
    ShaclmateOperationErrorDifferentia
  > = (parameters) => {
    parameters.resource.add(
      ShaclmateOperationErrorDifferentia.schema.properties.httpBinding.path,
      parameters.object.httpBinding.toList().flatMap((value) =>
        shaclmate_OperationErrorHttpBinding.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath:
            ShaclmateOperationErrorDifferentia.schema.properties.httpBinding
              .path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<ShaclmateOperationErrorDifferentia, "$identifier">
  > = (_shaclmateOperationErrorDifferentia) =>
    `ShaclmateOperationErrorDifferentia(${JSON.stringify(
      ShaclmateOperationErrorDifferentia.toStringRecord(
        _shaclmateOperationErrorDifferentia,
      ),
    )})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationErrorDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, ShaclmateOperationErrorDifferentia.Discriminated> = (
    parameters = {},
  ) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("ShaclmateOperationErrorDifferentia" as const),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            ShaclmateOperationErrorDifferentia.schema.properties.httpBinding
              .type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, {
        $toString: ShaclmateOperationErrorDifferentia.$toString,
      }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => ShaclmateOperationErrorDifferentia.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly httpBinding?:
      | shaclmate_OperationErrorHttpBinding
      | Maybe<shaclmate_OperationErrorHttpBinding>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: ShaclmateOperationErrorDifferentia.CreateParameters<$DefaultNamespaceT>,
  ) => ShaclmateOperationErrorDifferentia.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = ShaclmateOperationErrorDifferentia & {
    readonly termType: "ShaclmateOperationErrorDifferentia";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      ShaclmateOperationErrorDifferentia.is(value) &&
      "termType" in value &&
      value["termType"] === "ShaclmateOperationErrorDifferentia";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<ShaclmateOperationErrorDifferentia> = (
    value: unknown,
  ): value is ShaclmateOperationErrorDifferentia =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "httpBinding" in value &&
    $Maybe.is(shaclmate_OperationErrorHttpBinding.is)(value["httpBinding"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationErrorHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    ShaclmateOperationErrorDifferentia.Identifier,
    ShaclmateOperationErrorDifferentia
  > = $wrap_ToRdfResourceFunction<
    ShaclmateOperationErrorDifferentia.Identifier,
    ShaclmateOperationErrorDifferentia
  >(ShaclmateOperationErrorDifferentia._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    ShaclmateOperationErrorDifferentia,
    BlankNode | NamedNode
  > = (value, options) => [
    ShaclmateOperationErrorDifferentia.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<ShaclmateOperationErrorDifferentia, "$identifier">
  > = (_shaclmateOperationErrorDifferentia) =>
    $compactRecord({
      $identifier: _shaclmateOperationErrorDifferentia.$identifier().toString(),
    });
}

/**
 * Error type associated with an operation. Must be a struct type (i.e., have at least one sh:property).
 */
export type shaclmate_OperationError = sh_NodeShape &
  ShaclmateOperationErrorDifferentia;

export namespace shaclmate_OperationError {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_OperationError.Identifier,
    shaclmate_OperationError
  > = (parameters) => {
    sh_NodeShape._toRdfResource(parameters);
    ShaclmateOperationErrorDifferentia._toRdfResource(parameters);
  };

  export const $toString: $ToStringFunction<shaclmate_OperationError> = (
    value,
  ) =>
    JSON.stringify([
      sh_NodeShape.$toString(value),
      ShaclmateOperationErrorDifferentia.$toString(value),
    ]);

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationError.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_OperationError.Discriminated> = (parameters) =>
    sh_NodeShape
      .create(parameters)
      .chain((member0) =>
        ShaclmateOperationErrorDifferentia.create(parameters).map(
          (member1) => ({
            ...member0,
            ...member1,
            termType: "shaclmate_OperationError" as const,
          }),
        ),
      )
      .map((object) =>
        $monkeyPatchObject(object, {
          $toString: shaclmate_OperationError.$toString,
        }),
      );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = sh_NodeShape.CreateParameters<$DefaultNamespaceT> &
    ShaclmateOperationErrorDifferentia.CreateParameters<$DefaultNamespaceT>;

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: shaclmate_OperationError.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_OperationError.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_OperationError & {
    readonly termType: "shaclmate_OperationError";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_OperationError.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_OperationError";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_OperationError> = (
    value: unknown,
  ): value is shaclmate_OperationError.Discriminated =>
    sh_NodeShape.is(value) && ShaclmateOperationErrorDifferentia.is(value);

  export const schema = {
    kind: "ObjectIntersection",
    members: [
      sh_NodeShape.schema,
      ShaclmateOperationErrorDifferentia.schema,
    ] as const,
    shaclTypes: [dataFactory.namedNode("http://www.w3.org/ns/shacl#NodeShape")],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_OperationError.Identifier,
    shaclmate_OperationError
  > = $wrap_ToRdfResourceFunction<
    shaclmate_OperationError.Identifier,
    shaclmate_OperationError
  >(shaclmate_OperationError._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_OperationError,
    BlankNode | NamedNode
  > = (value, options) => [
    shaclmate_OperationError.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];
}

/**
 * Service operation.
 */
export type shaclmate_Operation = {
  readonly comment: readonly Literal[];

  /**
   * Error types associated with the operation.
   */
  readonly errors: readonly (
    | NamedNode
    | shaclmate_OperationError.Discriminated
  )[];

  /**
   * HTTP binding for the operation.
   */
  readonly httpBinding: Maybe<shaclmate_OperationHttpBinding>;

  /**
   * Optional operation input type.
   */
  readonly input: Maybe<shaclmate_OperationInput>;

  readonly label: readonly Literal[];

  /**
   * Identifier-safe name of the operation, incorporated into generated code.
   */
  readonly name: string;

  /**
   * Optional operation output type.
   */
  readonly output: Maybe<shaclmate_OperationOutput>;
};

export namespace shaclmate_Operation {
  export const _toRdfResource: $_ToRdfResourceFunction<
    shaclmate_Operation.Identifier,
    shaclmate_Operation
  > = (parameters) => {
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Operation.schema.properties.errors.path,
      parameters.object.errors.flatMap((item) =>
        ((value, _options): (NamedNode | BlankNode)[] => {
          if (value["termType"] === "NamedNode") {
            return [value];
          }
          if (value["termType"] === "shaclmate_OperationError") {
            return shaclmate_OperationError.toRdfResourceValues(value, {
              graph: _options.graph,
              propertyPath: _options.propertyPath,
              resource: _options.resource,
              resourceSet: _options.resourceSet,
            });
          }

          throw new Error("unable to serialize to RDF");
        })(item, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: shaclmate_Operation.schema.properties.errors.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Operation.schema.properties.httpBinding.path,
      parameters.object.httpBinding.toList().flatMap((value) =>
        shaclmate_OperationHttpBinding.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: shaclmate_Operation.schema.properties.httpBinding.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Operation.schema.properties.input.path,
      parameters.object.input.toList().flatMap((value) =>
        shaclmate_OperationInput.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: shaclmate_Operation.schema.properties.input.path,
        }),
      ),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Operation.schema.properties.name.path,
      [$literalFactory.string(parameters.object.name)],
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Operation.schema.properties.output.path,
      parameters.object.output.toList().flatMap((value) =>
        shaclmate_OperationOutput.toRdfResourceValues(value, {
          ignoreRdfType: parameters.ignoreRdfType,
          graph: parameters.graph,
          resource: parameters.resource,
          resourceSet: parameters.resourceSet,
          propertyPath: shaclmate_Operation.schema.properties.output.path,
        }),
      ),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<shaclmate_Operation, "label" | "name">
  > = (_shaclmateOperation) =>
    `shaclmate_Operation(${JSON.stringify(shaclmate_Operation.toStringRecord(_shaclmateOperation))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_Operation.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, shaclmate_Operation.Discriminated> = (parameters) =>
    $sequenceRecord({
      termType: Right("shaclmate_Operation" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      errors: $Set
        .fromJsScalar(
          <$DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder>(
            value:
              | NamedNode
              | shaclmate_OperationError.Discriminated
              | (keyof $DefaultNamespaceT & string),
            options: { defaultNamespace: $DefaultNamespaceT | undefined },
          ): Either<
            Error,
            NamedNode | shaclmate_OperationError.Discriminated
          > => {
            switch (typeof value) {
              case "object":
                return Either.of(value);
              case "string":
                return $NamedNode.fromJs(value, options);
              default:
                value satisfies never;
                throw new Error("should never reach this point");
            }
          },
        )(parameters.errors, { defaultNamespace: parameters.$defaultNamespace })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Operation.schema.properties.errors.type,
            value,
          ),
        ),
      httpBinding: $Maybe
        .fromJs($identityFromJsFunction)(parameters.httpBinding, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_Operation.schema.properties.httpBinding.type,
            value,
          ),
        ),
      input: $Maybe
        .fromJs($identityFromJsFunction)(parameters.input, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_Operation.schema.properties.input.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      name: Either.of(parameters.name),
      output: $Maybe
        .fromJs($identityFromJsFunction)(parameters.output, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            shaclmate_Operation.schema.properties.output.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: shaclmate_Operation.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly errors?:
      | NamedNode
      | shaclmate_OperationError.Discriminated
      | (keyof $DefaultNamespaceT & string)
      | readonly (
          | NamedNode
          | shaclmate_OperationError.Discriminated
          | (keyof $DefaultNamespaceT & string)
        )[];
    readonly httpBinding?:
      | shaclmate_OperationHttpBinding
      | Maybe<shaclmate_OperationHttpBinding>;
    readonly input?: shaclmate_OperationInput | Maybe<shaclmate_OperationInput>;
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly name: string;
    readonly output?:
      | shaclmate_OperationOutput
      | Maybe<shaclmate_OperationOutput>;
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: shaclmate_Operation.CreateParameters<$DefaultNamespaceT>,
  ) => shaclmate_Operation.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = shaclmate_Operation & {
    readonly termType: "shaclmate_Operation";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      shaclmate_Operation.is(value) &&
      "termType" in value &&
      value["termType"] === "shaclmate_Operation";
  }

  export type Identifier = BlankNode;
  export namespace Identifier {
    export const parse = $BlankNode.parse;
  }

  export const is: $TypeGuardFunction<shaclmate_Operation> = (
    value: unknown,
  ): value is shaclmate_Operation =>
    typeof value === "object" &&
    value !== null &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "errors" in value &&
    $Array.is(
      ((
        value: unknown,
      ): value is NamedNode | shaclmate_OperationError.Discriminated =>
        $NamedNode.is(value) ||
        shaclmate_OperationError.is(value)) satisfies $TypeGuardFunction<
        NamedNode | shaclmate_OperationError.Discriminated
      >,
    )(value["errors"]) &&
    "httpBinding" in value &&
    $Maybe.is(shaclmate_OperationHttpBinding.is)(value["httpBinding"]) &&
    "input" in value &&
    $Maybe.is(shaclmate_OperationInput.is)(value["input"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "name" in value &&
    $String.is(value["name"]) &&
    "output" in value &&
    $Maybe.is(shaclmate_OperationOutput.is)(value["output"]);

  export const schema = {
    kind: "Object",
    properties: {
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      errors: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#error"),
        get type() {
          return {
            get itemType() {
              return {
                kind: "DiscriminatedUnion",
                labels: { name: ["errors"] },
                members: {
                  NamedNode: {
                    discriminantValues: ["NamedNode"],
                    type: { kind: "Iri" } as const,
                  },
                  shaclmate_OperationError: {
                    discriminantValues: ["shaclmate_OperationError"],
                    type: shaclmate_OperationError.schema,
                  },
                },
              } as const;
            },
            kind: "Set",
          } as const;
        },
      } as const,
      httpBinding: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#httpBinding",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationHttpBinding.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      input: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#input"),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationInput.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      name: {
        kind: "Shacl",
        path: dataFactory.namedNode("http://purl.org/shaclmate/ontology#name"),
        type: { datatype: $xsd_string, kind: "String" } as const,
      } as const,
      output: {
        kind: "Shacl",
        path: dataFactory.namedNode(
          "http://purl.org/shaclmate/ontology#output",
        ),
        get type() {
          return {
            get itemType() {
              return shaclmate_OperationOutput.schema;
            },
            kind: "Option",
          } as const;
        },
      } as const,
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    shaclmate_Operation.Identifier,
    shaclmate_Operation
  > = $wrap_ToRdfResourceFunction<
    shaclmate_Operation.Identifier,
    shaclmate_Operation
  >(shaclmate_Operation._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    shaclmate_Operation,
    BlankNode
  > = (value, options) => [
    shaclmate_Operation.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<shaclmate_Operation, "label" | "name">
  > = (_shaclmateOperation) =>
    $compactRecord({
      label:
        _shaclmateOperation.label.length > 0
          ? `[${_shaclmateOperation.label.map((item) => item.toString())}]`
          : undefined,
      name: _shaclmateOperation.name.toString(),
    });
}

export type sh_Shape =
  | sh_NodeShape.Discriminated
  | sh_PropertyShape.Discriminated;

export namespace sh_Shape {
  export const $toString: $ToStringFunction<sh_Shape> = (value) => {
    if (value["termType"] === "sh_NodeShape") {
      return sh_NodeShape.$toString(value);
    }
    if (value["termType"] === "sh_PropertyShape") {
      return sh_PropertyShape.$toString(value);
    }

    throw new Error("unable to serialize to string");
  };

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_Shape> = (
    value: unknown,
  ): value is sh_Shape => sh_NodeShape.is(value) || sh_PropertyShape.is(value);

  export const schema = {
    kind: "ObjectDiscriminatedUnion",
    members: {
      sh_NodeShape: {
        discriminantValues: ["sh_NodeShape"],
        type: sh_NodeShape.schema,
      },
      sh_PropertyShape: {
        discriminantValues: ["sh_PropertyShape"],
        type: sh_PropertyShape.schema,
      },
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_Shape.Identifier,
    sh_Shape
  > = (object, options) => {
    if (object["termType"] === "sh_NodeShape") {
      return sh_NodeShape.toRdfResource(object, options);
    }
    if (object["termType"] === "sh_PropertyShape") {
      return sh_PropertyShape.toRdfResource(object, options);
    }
    throw new Error("unrecognized type");
  };

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_Shape,
    BlankNode | NamedNode
  > = (value, _options): (BlankNode | NamedNode)[] => {
    if (value["termType"] === "sh_NodeShape") {
      return sh_NodeShape.toRdfResourceValues(value, {
        graph: _options.graph,
        propertyPath: _options.propertyPath,
        resource: _options.resource,
        resourceSet: _options.resourceSet,
      });
    }
    if (value["termType"] === "sh_PropertyShape") {
      return sh_PropertyShape.toRdfResourceValues(value, {
        graph: _options.graph,
        propertyPath: _options.propertyPath,
        resource: _options.resource,
        resourceSet: _options.resourceSet,
      });
    }

    throw new Error("unable to serialize to RDF");
  };
}

export type sh_Severity = NamedNode<
  (typeof sh_Severity.schema)["inValues"][number]
>;

export namespace sh_Severity {
  const inValues = [
    "http://www.w3.org/ns/shacl#Info",
    "http://www.w3.org/ns/shacl#Warning",
    "http://www.w3.org/ns/shacl#Violation",
  ] as const;

  export const schema = {
    in: inValues.map((inValue) => dataFactory.namedNode(inValue)),
    inValues,
    kind: "Iri",
  } as const;

  export type Schema = typeof schema;
}

export type sh_PropertyGroup = {
  readonly $identifier: () => sh_PropertyGroup.Identifier;

  readonly comment: readonly Literal[];

  readonly label: readonly Literal[];
};

export namespace sh_PropertyGroup {
  export const _toRdfResource: $_ToRdfResourceFunction<
    sh_PropertyGroup.Identifier,
    sh_PropertyGroup
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        sh_PropertyGroup.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Omit<sh_PropertyGroup, "comment">
  > = (_shPropertyGroup) =>
    `sh_PropertyGroup(${JSON.stringify(sh_PropertyGroup.toStringRecord(_shPropertyGroup))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_PropertyGroup.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, sh_PropertyGroup.Discriminated> = (parameters = {}) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("sh_PropertyGroup" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: sh_PropertyGroup.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => sh_PropertyGroup.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters?: sh_PropertyGroup.CreateParameters<$DefaultNamespaceT>,
  ) => sh_PropertyGroup.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = sh_PropertyGroup & {
    readonly termType: "sh_PropertyGroup";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      sh_PropertyGroup.is(value) &&
      "termType" in value &&
      value["termType"] === "sh_PropertyGroup";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<sh_PropertyGroup> = (
    value: unknown,
  ): value is sh_PropertyGroup =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/ns/shacl#PropertyGroup"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    sh_PropertyGroup.Identifier,
    sh_PropertyGroup
  > = $wrap_ToRdfResourceFunction<
    sh_PropertyGroup.Identifier,
    sh_PropertyGroup
  >(sh_PropertyGroup._toRdfResource);

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    sh_PropertyGroup,
    BlankNode | NamedNode
  > = (value, options) => [
    sh_PropertyGroup.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Omit<sh_PropertyGroup, "comment">
  > = (_shPropertyGroup) =>
    $compactRecord({
      $identifier: _shPropertyGroup.$identifier().toString(),
      label:
        _shPropertyGroup.label.length > 0
          ? `[${_shPropertyGroup.label.map((item) => item.toString())}]`
          : undefined,
    });
}

export type rdfx_LangStringOrString = string | Literal;

export namespace rdfx_LangStringOrString {
  export const $toString: $ToStringFunction<rdfx_LangStringOrString> = (
    value,
  ) => {
    if (typeof value === "string") {
      return value.toString();
    }
    if (typeof value === "object") {
      return value.toString();
    }

    throw new Error("unable to serialize to string");
  };

  export const fromJs = $identityFromJsFunction;

  export const is: $TypeGuardFunction<rdfx_LangStringOrString> = (
    value: unknown,
  ): value is rdfx_LangStringOrString =>
    $String.is(value) || $LangString.is(value);

  export const schema = {
    kind: "DiscriminatedUnion",
    members: {
      string: {
        discriminantValues: ["string"],
        type: { datatype: $xsd_string, kind: "String" } as const,
      },
      object: {
        discriminantValues: ["object"],
        type: { kind: "LangString" } as const,
      },
    },
  } as const;

  export type Schema = typeof schema;

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    rdfx_LangStringOrString,
    Literal
  > = (value, _options): Literal[] => {
    if (typeof value === "string") {
      return [$literalFactory.string(value)];
    }
    if (typeof value === "object") {
      return [value];
    }

    throw new Error("unable to serialize to RDF");
  };
}

export type rdfs_Class = {
  readonly $identifier: () => rdfs_Class.Identifier;

  readonly comment: readonly Literal[];

  readonly isDefinedBy: Maybe<NamedNode>;

  readonly label: readonly Literal[];

  readonly seeAlso: readonly (NamedNode | Literal)[];

  readonly subClassOf: readonly NamedNode[];

  readonly type: readonly NamedNode[];
};

export namespace rdfs_Class {
  export const _toRdfResource: $_ToRdfResourceFunction<
    rdfs_Class.Identifier,
    rdfs_Class
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        rdfs_Class.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.isDefinedBy.path,
      parameters.object.isDefinedBy.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.seeAlso.path,
      parameters.object.seeAlso.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.subClassOf.path,
      parameters.object.subClassOf.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.type.path,
      parameters.object.type.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<rdfs_Class, "$identifier" | "label">
  > = (_rdfsClass) =>
    `rdfs_Class(${JSON.stringify(rdfs_Class.toStringRecord(_rdfsClass))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdfs_Class.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, rdfs_Class.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("rdfs_Class" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      isDefinedBy: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.isDefinedBy, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.isDefinedBy.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      seeAlso: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.seeAlso, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.seeAlso.type,
            value,
          ),
        ),
      subClassOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.subClassOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.subClassOf.type,
            value,
          ),
        ),
      type: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.type, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.type.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: rdfs_Class.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => rdfs_Class.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly isDefinedBy?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly seeAlso?: (NamedNode | Literal) | readonly (NamedNode | Literal)[];
    readonly subClassOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly type?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdfs_Class.CreateParameters<$DefaultNamespaceT>,
  ) => rdfs_Class.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = rdfs_Class & { readonly termType: "rdfs_Class" };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      rdfs_Class.is(value) &&
      "termType" in value &&
      value["termType"] === "rdfs_Class";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<rdfs_Class> = (
    value: unknown,
  ): value is rdfs_Class =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "isDefinedBy" in value &&
    $Maybe.is($NamedNode.is)(value["isDefinedBy"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "seeAlso" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["seeAlso"]) &&
    "subClassOf" in value &&
    $Array.is($NamedNode.is)(value["subClassOf"]) &&
    "type" in value &&
    $Array.is($NamedNode.is)(value["type"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      isDefinedBy: {
        kind: "Shacl",
        path: $rdfs_isDefinedBy,
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      seeAlso: {
        kind: "Shacl",
        path: $rdfs_seeAlso,
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      subClassOf: {
        kind: "Shacl",
        path: $rdfs_subClassOf,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      type: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [$rdfs_Class],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    rdfs_Class.Identifier,
    rdfs_Class
  > = $wrap_ToRdfResourceFunction<rdfs_Class.Identifier, rdfs_Class>(
    rdfs_Class._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    rdfs_Class,
    NamedNode
  > = (value, options) => [
    rdfs_Class.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<rdfs_Class, "$identifier" | "label">
  > = (_rdfsClass) =>
    $compactRecord({
      $identifier: _rdfsClass.$identifier().toString(),
      label:
        _rdfsClass.label.length > 0
          ? `[${_rdfsClass.label.map((item) => item.toString())}]`
          : undefined,
    });
}

export type rdf_Statement = {
  readonly $identifier: () => rdf_Statement.Identifier;

  readonly comment: readonly Literal[];

  readonly isDefinedBy: Maybe<NamedNode>;

  readonly label: readonly Literal[];

  readonly object: BlankNode | NamedNode | Literal;

  readonly predicate: NamedNode;

  readonly seeAlso: readonly (NamedNode | Literal)[];

  readonly subject: BlankNode | NamedNode | Literal;

  readonly type: readonly NamedNode[];
};

export namespace rdf_Statement {
  export const _toRdfResource: $_ToRdfResourceFunction<
    rdf_Statement.Identifier,
    rdf_Statement
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        rdf_Statement.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.isDefinedBy.path,
      parameters.object.isDefinedBy.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Statement.schema.properties.object.path,
      [parameters.object.object],
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Statement.schema.properties.predicate.path,
      [parameters.object.predicate],
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.seeAlso.path,
      parameters.object.seeAlso.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Statement.schema.properties.subject.path,
      [parameters.object.subject],
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.type.path,
      parameters.object.type.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<rdf_Statement, "$identifier" | "label">
  > = (_rdfStatement) =>
    `rdf_Statement(${JSON.stringify(rdf_Statement.toStringRecord(_rdfStatement))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdf_Statement.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, rdf_Statement.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $Identifier.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("rdf_Statement" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      isDefinedBy: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.isDefinedBy, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.isDefinedBy.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      object: Either.of(parameters.object),
      predicate: $NamedNode.fromJs(parameters.predicate, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      seeAlso: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.seeAlso, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.seeAlso.type,
            value,
          ),
        ),
      subject: Either.of(parameters.subject),
      type: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.type, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.type.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: rdf_Statement.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier?:
      | (() => rdf_Statement.Identifier)
      | BlankNode
      | NamedNode
      | (keyof $DefaultNamespaceT & string);
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly isDefinedBy?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly object: BlankNode | NamedNode | Literal;
    readonly predicate: (keyof $DefaultNamespaceT & string) | NamedNode;
    readonly seeAlso?: (NamedNode | Literal) | readonly (NamedNode | Literal)[];
    readonly subject: BlankNode | NamedNode | Literal;
    readonly type?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdf_Statement.CreateParameters<$DefaultNamespaceT>,
  ) => rdf_Statement.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = rdf_Statement & {
    readonly termType: "rdf_Statement";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      rdf_Statement.is(value) &&
      "termType" in value &&
      value["termType"] === "rdf_Statement";
  }

  export type Identifier = $Identifier;
  export namespace Identifier {
    export const parse = $Identifier.parse;
  }

  export const is: $TypeGuardFunction<rdf_Statement> = (
    value: unknown,
  ): value is rdf_Statement =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $Identifier.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "isDefinedBy" in value &&
    $Maybe.is($NamedNode.is)(value["isDefinedBy"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "object" in value &&
    $Term.is(value["object"]) &&
    "predicate" in value &&
    $NamedNode.is(value["predicate"]) &&
    "seeAlso" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["seeAlso"]) &&
    "subject" in value &&
    $Term.is(value["subject"]) &&
    "type" in value &&
    $Array.is($NamedNode.is)(value["type"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Identifier" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      isDefinedBy: {
        kind: "Shacl",
        path: $rdfs_isDefinedBy,
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      object: {
        kind: "Shacl",
        path: $rdf_object,
        type: {
          kind: "Term",
          types: ["BlankNode", "NamedNode", "Literal"],
        } as const,
      } as const,
      predicate: {
        kind: "Shacl",
        path: $rdf_predicate,
        type: { kind: "Iri" } as const,
      } as const,
      seeAlso: {
        kind: "Shacl",
        path: $rdfs_seeAlso,
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      subject: {
        kind: "Shacl",
        path: $rdf_subject,
        type: {
          kind: "Term",
          types: ["BlankNode", "NamedNode", "Literal"],
        } as const,
      } as const,
      type: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [$rdf_Statement],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    rdf_Statement.Identifier,
    rdf_Statement
  > = $wrap_ToRdfResourceFunction<rdf_Statement.Identifier, rdf_Statement>(
    rdf_Statement._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    rdf_Statement,
    BlankNode | NamedNode
  > = (value, options) => [
    rdf_Statement.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<rdf_Statement, "$identifier" | "label">
  > = (_rdfStatement) =>
    $compactRecord({
      $identifier: _rdfStatement.$identifier().toString(),
      label:
        _rdfStatement.label.length > 0
          ? `[${_rdfStatement.label.map((item) => item.toString())}]`
          : undefined,
    });
}

export type rdf_Property = {
  readonly $identifier: () => rdf_Property.Identifier;

  readonly comment: readonly Literal[];

  readonly domain: readonly NamedNode[];

  readonly isDefinedBy: Maybe<NamedNode>;

  readonly label: readonly Literal[];

  readonly range: readonly NamedNode[];

  readonly seeAlso: readonly (NamedNode | Literal)[];

  readonly subPropertyOf: readonly NamedNode[];

  readonly type: readonly NamedNode[];
};

export namespace rdf_Property {
  export const _toRdfResource: $_ToRdfResourceFunction<
    rdf_Property.Identifier,
    rdf_Property
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        rdf_Property.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Property.schema.properties.domain.path,
      parameters.object.domain.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      sh_BaseShape.schema.properties.isDefinedBy.path,
      parameters.object.isDefinedBy.toList(),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Property.schema.properties.range.path,
      parameters.object.range.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.seeAlso.path,
      parameters.object.seeAlso.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      rdf_Property.schema.properties.subPropertyOf.path,
      parameters.object.subPropertyOf.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      skos_BaseResource.schema.properties.type.path,
      parameters.object.type.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<
    Pick<rdf_Property, "$identifier" | "label">
  > = (_rdfProperty) =>
    `rdf_Property(${JSON.stringify(rdf_Property.toStringRecord(_rdfProperty))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdf_Property.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, rdf_Property.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("rdf_Property" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      domain: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.domain, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            rdf_Property.schema.properties.domain.type,
            value,
          ),
        ),
      isDefinedBy: $Maybe
        .fromJs($NamedNode.fromJs)(parameters.isDefinedBy, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Maybe.validate($identityValidationFunction)(
            sh_BaseShape.schema.properties.isDefinedBy.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
      range: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.range, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            rdf_Property.schema.properties.range.type,
            value,
          ),
        ),
      seeAlso: $Set
        .fromJsScalar($identityFromJsFunction)(parameters.seeAlso, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.seeAlso.type,
            value,
          ),
        ),
      subPropertyOf: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.subPropertyOf, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            rdf_Property.schema.properties.subPropertyOf.type,
            value,
          ),
        ),
      type: $Set
        .fromJsScalar($NamedNode.fromJs)(parameters.type, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            skos_BaseResource.schema.properties.type.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: rdf_Property.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => rdf_Property.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly domain?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly isDefinedBy?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | Maybe<NamedNode>;
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly range?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly seeAlso?: (NamedNode | Literal) | readonly (NamedNode | Literal)[];
    readonly subPropertyOf?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
    readonly type?:
      | (keyof $DefaultNamespaceT & string)
      | NamedNode
      | readonly ((keyof $DefaultNamespaceT & string) | NamedNode)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: rdf_Property.CreateParameters<$DefaultNamespaceT>,
  ) => rdf_Property.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = rdf_Property & {
    readonly termType: "rdf_Property";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      rdf_Property.is(value) &&
      "termType" in value &&
      value["termType"] === "rdf_Property";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<rdf_Property> = (
    value: unknown,
  ): value is rdf_Property =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "domain" in value &&
    $Array.is($NamedNode.is)(value["domain"]) &&
    "isDefinedBy" in value &&
    $Maybe.is($NamedNode.is)(value["isDefinedBy"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]) &&
    "range" in value &&
    $Array.is($NamedNode.is)(value["range"]) &&
    "seeAlso" in value &&
    $Array.is(
      ((value) =>
        $NamedNode.is(value) ||
        $Literal.is(value)) satisfies $TypeGuardFunction<NamedNode | Literal>,
    )(value["seeAlso"]) &&
    "subPropertyOf" in value &&
    $Array.is($NamedNode.is)(value["subPropertyOf"]) &&
    "type" in value &&
    $Array.is($NamedNode.is)(value["type"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      domain: {
        kind: "Shacl",
        path: $rdfs_domain,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      isDefinedBy: {
        kind: "Shacl",
        path: $rdfs_isDefinedBy,
        type: { itemType: { kind: "Iri" } as const, kind: "Option" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      range: {
        kind: "Shacl",
        path: $rdfs_range,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      seeAlso: {
        kind: "Shacl",
        path: $rdfs_seeAlso,
        type: {
          itemType: { kind: "Term", types: ["NamedNode", "Literal"] } as const,
          kind: "Set",
        } as const,
      } as const,
      subPropertyOf: {
        kind: "Shacl",
        path: $rdfs_subPropertyOf,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
      type: {
        kind: "Shacl",
        path: $rdf_type,
        type: { itemType: { kind: "Iri" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [$rdf_Property],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    rdf_Property.Identifier,
    rdf_Property
  > = $wrap_ToRdfResourceFunction<rdf_Property.Identifier, rdf_Property>(
    rdf_Property._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    rdf_Property,
    NamedNode
  > = (value, options) => [
    rdf_Property.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Pick<rdf_Property, "$identifier" | "label">
  > = (_rdfProperty) =>
    $compactRecord({
      $identifier: _rdfProperty.$identifier().toString(),
      label:
        _rdfProperty.label.length > 0
          ? `[${_rdfProperty.label.map((item) => item.toString())}]`
          : undefined,
    });
}

export type owl_Ontology = {
  readonly $identifier: () => owl_Ontology.Identifier;

  readonly comment: readonly Literal[];

  readonly label: readonly Literal[];
};

export namespace owl_Ontology {
  export const _toRdfResource: $_ToRdfResourceFunction<
    owl_Ontology.Identifier,
    owl_Ontology
  > = (parameters) => {
    if (!parameters.ignoreRdfType) {
      parameters.resource.add(
        $rdf_type,
        owl_Ontology.schema.shaclTypes,
        parameters.graph,
      );
    }
    parameters.resource.add(
      shaclmate_Service.schema.properties.comment.path,
      parameters.object.comment.flatMap((item) => [item]),
      parameters.graph,
    );
    parameters.resource.add(
      shaclmate_Service.schema.properties.label.path,
      parameters.object.label.flatMap((item) => [item]),
      parameters.graph,
    );
    return parameters.resource;
  };

  export const $toString: $ToStringFunction<Omit<owl_Ontology, "comment">> = (
    _owlOntology,
  ) =>
    `owl_Ontology(${JSON.stringify(owl_Ontology.toStringRecord(_owlOntology))})`;

  export const create: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: owl_Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => Either<Error, owl_Ontology.Discriminated> = (parameters) =>
    $sequenceRecord({
      $identifier: $NamedNode.Thunk.fromJs(parameters.$identifier, {
        defaultNamespace: parameters.$defaultNamespace,
      }),
      termType: Right("owl_Ontology" as const),
      comment: $Set
        .fromJsScalar($Literal.fromJs)(parameters.comment, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.comment.type,
            value,
          ),
        ),
      label: $Set
        .fromJsScalar($Literal.fromJs)(parameters.label, {
          defaultNamespace: parameters.$defaultNamespace,
        })
        .chain((value) =>
          $Array.validate($identityValidationFunction)(
            shaclmate_Service.schema.properties.label.type,
            value,
          ),
        ),
    }).map((object) =>
      $monkeyPatchObject(object, { $toString: owl_Ontology.$toString }),
    );

  export type CreateParameters<
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  > = {
    readonly $defaultNamespace?: $DefaultNamespaceT;
    readonly $identifier:
      | (() => owl_Ontology.Identifier)
      | (keyof $DefaultNamespaceT & string)
      | NamedNode;
    readonly comment?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
    readonly label?:
      | bigint
      | boolean
      | number
      | string
      | Date
      | Literal
      | readonly (bigint | boolean | number | string | Date | Literal)[];
  };

  export const createUnsafe: <
    $DefaultNamespaceT extends NamespaceBuilder = NamespaceBuilder,
  >(
    parameters: owl_Ontology.CreateParameters<$DefaultNamespaceT>,
  ) => owl_Ontology.Discriminated = (parameters) =>
    create(parameters).unsafeCoerce();

  export type Discriminated = owl_Ontology & {
    readonly termType: "owl_Ontology";
  };

  export namespace Discriminated {
    export const is: $TypeGuardFunction<Discriminated> = (
      value,
    ): value is Discriminated =>
      owl_Ontology.is(value) &&
      "termType" in value &&
      value["termType"] === "owl_Ontology";
  }

  export type Identifier = NamedNode;
  export namespace Identifier {
    export const parse = $NamedNode.parse;
  }

  export const is: $TypeGuardFunction<owl_Ontology> = (
    value: unknown,
  ): value is owl_Ontology =>
    typeof value === "object" &&
    value !== null &&
    "$identifier" in value &&
    typeof value["$identifier"] === "function" &&
    $NamedNode.is(value["$identifier"]()) &&
    "comment" in value &&
    $Array.is($Literal.is)(value["comment"]) &&
    "label" in value &&
    $Array.is($Literal.is)(value["label"]);

  export const schema = {
    kind: "Object",
    properties: {
      $identifier: {
        kind: "Identifier",
        type: { kind: "Iri" } as const,
      } as const,
      comment: {
        kind: "Shacl",
        path: $rdfs_comment,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
      label: {
        kind: "Shacl",
        path: $rdfs_label,
        type: { itemType: { kind: "Literal" } as const, kind: "Set" } as const,
      } as const,
    },
    shaclTypes: [
      dataFactory.namedNode("http://www.w3.org/2002/07/owl#Ontology"),
    ],
  } as const;

  export type Schema = typeof schema;

  export const toRdfResource: $ToRdfResourceFunction<
    owl_Ontology.Identifier,
    owl_Ontology
  > = $wrap_ToRdfResourceFunction<owl_Ontology.Identifier, owl_Ontology>(
    owl_Ontology._toRdfResource,
  );

  export const toRdfResourceValues: $ToRdfResourceValuesFunction<
    owl_Ontology,
    NamedNode
  > = (value, options) => [
    owl_Ontology.toRdfResource(value, {
      graph: options.graph,
      resourceSet: options.resourceSet,
    }).identifier,
  ];

  export const toStringRecord: $ToStringRecordFunction<
    Omit<owl_Ontology, "comment">
  > = (_owlOntology) =>
    $compactRecord({
      $identifier: _owlOntology.$identifier().toString(),
      label:
        _owlOntology.label.length > 0
          ? `[${_owlOntology.label.map((item) => item.toString())}]`
          : undefined,
    });
}

export type HttpSuccessStatusCode = HttpSuccessStatusCode.Schema["in"][number];

export namespace HttpSuccessStatusCode {
  export const schema = {
    datatype: $xsd_int,
    in: [200, 201, 202, 203, 204, 205, 206, 207, 208, 226] as const,
    kind: "Int",
  } as const;

  export type Schema = typeof schema;
}

export type HttpMethod = HttpMethod.Schema["in"][number];

export namespace HttpMethod {
  export const schema = {
    datatype: $xsd_string,
    in: ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"] as const,
    kind: "String",
  } as const;

  export type Schema = typeof schema;
}

export type HttpErrorStatusCode = HttpErrorStatusCode.Schema["in"][number];

export namespace HttpErrorStatusCode {
  export const schema = {
    datatype: $xsd_int,
    in: [
      400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414,
      415, 416, 417, 418, 421, 422, 423, 424, 425, 426, 428, 429, 431, 451, 500,
      501, 502, 503, 504, 505, 506, 507, 508, 510, 511,
    ] as const,
    kind: "Int",
  } as const;

  export type Schema = typeof schema;
}

export type $Object =
  | owl_Ontology.Discriminated
  | rdf_Property.Discriminated
  | rdf_Statement.Discriminated
  | rdfs_Class.Discriminated
  | sh_BaseShape.Discriminated
  | sh_NodeShapeDifferentia.Discriminated
  | sh_PropertyGroup.Discriminated
  | sh_PropertyShapeDifferentia.Discriminated
  | shaclmate_Operation.Discriminated
  | shaclmate_OperationErrorHttpBinding.Discriminated
  | shaclmate_OperationHttpBinding.Discriminated
  | shaclmate_OperationInputHttpBinding.Discriminated
  | shaclmate_OperationOutputHttpBinding.Discriminated
  | shaclmate_Service.Discriminated
  | ShaclmateOperationErrorDifferentia.Discriminated
  | ShaclmateOperationInputDifferentia.Discriminated
  | ShaclmateOperationOutputDifferentia.Discriminated
  | skos_BaseResource.Discriminated
  | skos_CollectionDifferentia.Discriminated
  | skos_ConceptDifferentia.Discriminated
  | skos_ConceptSchemeDifferentia.Discriminated
  | skos_OrderedCollectionDifferentia.Discriminated
  | sh_NodeShape.Discriminated
  | sh_PropertyShape.Discriminated
  | shaclmate_OperationError.Discriminated
  | shaclmate_OperationInput.Discriminated
  | shaclmate_OperationOutput.Discriminated
  | skos_Collection.Discriminated
  | skos_Concept.Discriminated
  | skos_ConceptScheme.Discriminated
  | skos_OrderedCollection.Discriminated;

export namespace $Object {
  export function isowl_Ontology(
    object: $Object,
  ): object is owl_Ontology.Discriminated {
    return object.termType === "owl_Ontology";
  }

  export function isrdf_Property(
    object: $Object,
  ): object is rdf_Property.Discriminated {
    return object.termType === "rdf_Property";
  }

  export function isrdf_Statement(
    object: $Object,
  ): object is rdf_Statement.Discriminated {
    return object.termType === "rdf_Statement";
  }

  export function isrdfs_Class(
    object: $Object,
  ): object is rdfs_Class.Discriminated {
    return object.termType === "rdfs_Class";
  }

  export function issh_BaseShape(
    object: $Object,
  ): object is sh_BaseShape.Discriminated {
    return object.termType === "sh_BaseShape";
  }

  export function issh_NodeShapeDifferentia(
    object: $Object,
  ): object is sh_NodeShapeDifferentia.Discriminated {
    return object.termType === "sh_NodeShapeDifferentia";
  }

  export function issh_PropertyGroup(
    object: $Object,
  ): object is sh_PropertyGroup.Discriminated {
    return object.termType === "sh_PropertyGroup";
  }

  export function issh_PropertyShapeDifferentia(
    object: $Object,
  ): object is sh_PropertyShapeDifferentia.Discriminated {
    return object.termType === "sh_PropertyShapeDifferentia";
  }

  export function isshaclmate_Operation(
    object: $Object,
  ): object is shaclmate_Operation.Discriminated {
    return object.termType === "shaclmate_Operation";
  }

  export function isshaclmate_OperationErrorHttpBinding(
    object: $Object,
  ): object is shaclmate_OperationErrorHttpBinding.Discriminated {
    return object.termType === "shaclmate_OperationErrorHttpBinding";
  }

  export function isshaclmate_OperationHttpBinding(
    object: $Object,
  ): object is shaclmate_OperationHttpBinding.Discriminated {
    return object.termType === "shaclmate_OperationHttpBinding";
  }

  export function isshaclmate_OperationInputHttpBinding(
    object: $Object,
  ): object is shaclmate_OperationInputHttpBinding.Discriminated {
    return object.termType === "shaclmate_OperationInputHttpBinding";
  }

  export function isshaclmate_OperationOutputHttpBinding(
    object: $Object,
  ): object is shaclmate_OperationOutputHttpBinding.Discriminated {
    return object.termType === "shaclmate_OperationOutputHttpBinding";
  }

  export function isshaclmate_Service(
    object: $Object,
  ): object is shaclmate_Service.Discriminated {
    return object.termType === "shaclmate_Service";
  }

  export function isShaclmateOperationErrorDifferentia(
    object: $Object,
  ): object is ShaclmateOperationErrorDifferentia.Discriminated {
    return object.termType === "ShaclmateOperationErrorDifferentia";
  }

  export function isShaclmateOperationInputDifferentia(
    object: $Object,
  ): object is ShaclmateOperationInputDifferentia.Discriminated {
    return object.termType === "ShaclmateOperationInputDifferentia";
  }

  export function isShaclmateOperationOutputDifferentia(
    object: $Object,
  ): object is ShaclmateOperationOutputDifferentia.Discriminated {
    return object.termType === "ShaclmateOperationOutputDifferentia";
  }

  export function isskos_BaseResource(
    object: $Object,
  ): object is skos_BaseResource.Discriminated {
    return object.termType === "skos_BaseResource";
  }

  export function isskos_CollectionDifferentia(
    object: $Object,
  ): object is skos_CollectionDifferentia.Discriminated {
    return object.termType === "skos_CollectionDifferentia";
  }

  export function isskos_ConceptDifferentia(
    object: $Object,
  ): object is skos_ConceptDifferentia.Discriminated {
    return object.termType === "skos_ConceptDifferentia";
  }

  export function isskos_ConceptSchemeDifferentia(
    object: $Object,
  ): object is skos_ConceptSchemeDifferentia.Discriminated {
    return object.termType === "skos_ConceptSchemeDifferentia";
  }

  export function isskos_OrderedCollectionDifferentia(
    object: $Object,
  ): object is skos_OrderedCollectionDifferentia.Discriminated {
    return object.termType === "skos_OrderedCollectionDifferentia";
  }

  export function issh_Shape(object: $Object): object is sh_Shape {
    switch (object.termType) {
      case "sh_NodeShape":
      case "sh_PropertyShape":
        return true;
      default:
        return false;
    }
  }

  export function issh_NodeShape(
    object: $Object,
  ): object is sh_NodeShape.Discriminated {
    return object.termType === "sh_NodeShape";
  }

  export function issh_PropertyShape(
    object: $Object,
  ): object is sh_PropertyShape.Discriminated {
    return object.termType === "sh_PropertyShape";
  }

  export function isshaclmate_OperationError(
    object: $Object,
  ): object is shaclmate_OperationError.Discriminated {
    return object.termType === "shaclmate_OperationError";
  }

  export function isshaclmate_OperationInput(
    object: $Object,
  ): object is shaclmate_OperationInput.Discriminated {
    return object.termType === "shaclmate_OperationInput";
  }

  export function isshaclmate_OperationOutput(
    object: $Object,
  ): object is shaclmate_OperationOutput.Discriminated {
    return object.termType === "shaclmate_OperationOutput";
  }

  export function isskos_Collection(
    object: $Object,
  ): object is skos_Collection.Discriminated {
    return object.termType === "skos_Collection";
  }

  export function isskos_Concept(
    object: $Object,
  ): object is skos_Concept.Discriminated {
    return object.termType === "skos_Concept";
  }

  export function isskos_ConceptScheme(
    object: $Object,
  ): object is skos_ConceptScheme.Discriminated {
    return object.termType === "skos_ConceptScheme";
  }

  export function isskos_OrderedCollection(
    object: $Object,
  ): object is skos_OrderedCollection.Discriminated {
    return object.termType === "skos_OrderedCollection";
  }

  export const toRdfResource: $ToRdfResourceFunction<
    Resource.Identifier,
    $Object
  > = (object, options) => {
    switch (object.termType) {
      case "owl_Ontology":
        return owl_Ontology.toRdfResource(object, options);
      case "rdf_Property":
        return rdf_Property.toRdfResource(object, options);
      case "rdf_Statement":
        return rdf_Statement.toRdfResource(object, options);
      case "rdfs_Class":
        return rdfs_Class.toRdfResource(object, options);
      case "sh_BaseShape":
        return sh_BaseShape.toRdfResource(object, options);
      case "sh_NodeShapeDifferentia":
        return sh_NodeShapeDifferentia.toRdfResource(object, options);
      case "sh_PropertyGroup":
        return sh_PropertyGroup.toRdfResource(object, options);
      case "sh_PropertyShapeDifferentia":
        return sh_PropertyShapeDifferentia.toRdfResource(object, options);
      case "shaclmate_Operation":
        return shaclmate_Operation.toRdfResource(object, options);
      case "shaclmate_OperationErrorHttpBinding":
        return shaclmate_OperationErrorHttpBinding.toRdfResource(
          object,
          options,
        );
      case "shaclmate_OperationHttpBinding":
        return shaclmate_OperationHttpBinding.toRdfResource(object, options);
      case "shaclmate_OperationInputHttpBinding":
        return shaclmate_OperationInputHttpBinding.toRdfResource(
          object,
          options,
        );
      case "shaclmate_OperationOutputHttpBinding":
        return shaclmate_OperationOutputHttpBinding.toRdfResource(
          object,
          options,
        );
      case "shaclmate_Service":
        return shaclmate_Service.toRdfResource(object, options);
      case "ShaclmateOperationErrorDifferentia":
        return ShaclmateOperationErrorDifferentia.toRdfResource(
          object,
          options,
        );
      case "ShaclmateOperationInputDifferentia":
        return ShaclmateOperationInputDifferentia.toRdfResource(
          object,
          options,
        );
      case "ShaclmateOperationOutputDifferentia":
        return ShaclmateOperationOutputDifferentia.toRdfResource(
          object,
          options,
        );
      case "skos_BaseResource":
        return skos_BaseResource.toRdfResource(object, options);
      case "skos_CollectionDifferentia":
        return skos_CollectionDifferentia.toRdfResource(object, options);
      case "skos_ConceptDifferentia":
        return skos_ConceptDifferentia.toRdfResource(object, options);
      case "skos_ConceptSchemeDifferentia":
        return skos_ConceptSchemeDifferentia.toRdfResource(object, options);
      case "skos_OrderedCollectionDifferentia":
        return skos_OrderedCollectionDifferentia.toRdfResource(object, options);
      case "sh_NodeShape":
        return sh_NodeShape.toRdfResource(object, options);
      case "sh_PropertyShape":
        return sh_PropertyShape.toRdfResource(object, options);
      case "shaclmate_OperationError":
        return shaclmate_OperationError.toRdfResource(object, options);
      case "shaclmate_OperationInput":
        return shaclmate_OperationInput.toRdfResource(object, options);
      case "shaclmate_OperationOutput":
        return shaclmate_OperationOutput.toRdfResource(object, options);
      case "skos_Collection":
        return skos_Collection.toRdfResource(object, options);
      case "skos_Concept":
        return skos_Concept.toRdfResource(object, options);
      case "skos_ConceptScheme":
        return skos_ConceptScheme.toRdfResource(object, options);
      case "skos_OrderedCollection":
        return skos_OrderedCollection.toRdfResource(object, options);
      default:
        object satisfies never;
        throw new Error("should never reach this point");
    }
  };

  export function $toString(object: $Object) {
    switch (object.termType) {
      case "owl_Ontology":
        return owl_Ontology.$toString(object);
      case "rdf_Property":
        return rdf_Property.$toString(object);
      case "rdf_Statement":
        return rdf_Statement.$toString(object);
      case "rdfs_Class":
        return rdfs_Class.$toString(object);
      case "sh_BaseShape":
        return sh_BaseShape.$toString(object);
      case "sh_NodeShapeDifferentia":
        return sh_NodeShapeDifferentia.$toString(object);
      case "sh_PropertyGroup":
        return sh_PropertyGroup.$toString(object);
      case "sh_PropertyShapeDifferentia":
        return sh_PropertyShapeDifferentia.$toString(object);
      case "shaclmate_Operation":
        return shaclmate_Operation.$toString(object);
      case "shaclmate_OperationErrorHttpBinding":
        return shaclmate_OperationErrorHttpBinding.$toString(object);
      case "shaclmate_OperationHttpBinding":
        return shaclmate_OperationHttpBinding.$toString(object);
      case "shaclmate_OperationInputHttpBinding":
        return shaclmate_OperationInputHttpBinding.$toString(object);
      case "shaclmate_OperationOutputHttpBinding":
        return shaclmate_OperationOutputHttpBinding.$toString(object);
      case "shaclmate_Service":
        return shaclmate_Service.$toString(object);
      case "ShaclmateOperationErrorDifferentia":
        return ShaclmateOperationErrorDifferentia.$toString(object);
      case "ShaclmateOperationInputDifferentia":
        return ShaclmateOperationInputDifferentia.$toString(object);
      case "ShaclmateOperationOutputDifferentia":
        return ShaclmateOperationOutputDifferentia.$toString(object);
      case "skos_BaseResource":
        return skos_BaseResource.$toString(object);
      case "skos_CollectionDifferentia":
        return skos_CollectionDifferentia.$toString(object);
      case "skos_ConceptDifferentia":
        return skos_ConceptDifferentia.$toString(object);
      case "skos_ConceptSchemeDifferentia":
        return skos_ConceptSchemeDifferentia.$toString(object);
      case "skos_OrderedCollectionDifferentia":
        return skos_OrderedCollectionDifferentia.$toString(object);
      case "sh_NodeShape":
        return sh_NodeShape.$toString(object);
      case "sh_PropertyShape":
        return sh_PropertyShape.$toString(object);
      case "shaclmate_OperationError":
        return shaclmate_OperationError.$toString(object);
      case "shaclmate_OperationInput":
        return shaclmate_OperationInput.$toString(object);
      case "shaclmate_OperationOutput":
        return shaclmate_OperationOutput.$toString(object);
      case "skos_Collection":
        return skos_Collection.$toString(object);
      case "skos_Concept":
        return skos_Concept.$toString(object);
      case "skos_ConceptScheme":
        return skos_ConceptScheme.$toString(object);
      case "skos_OrderedCollection":
        return skos_OrderedCollection.$toString(object);
      default:
        object satisfies never;
        throw new Error("should never reach this point");
    }
  }
}
